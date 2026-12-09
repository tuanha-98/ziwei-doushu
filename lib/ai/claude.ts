import 'server-only';
import Anthropic from '@anthropic-ai/sdk';

/** Model mặc định; đổi qua biến môi trường ANTHROPIC_MODEL. */
export const CLAUDE_MODEL = process.env.ANTHROPIC_MODEL || 'claude-opus-4-6';

let client: Anthropic | null = null;

/** Trả về null nếu chưa cấu hình ANTHROPIC_API_KEY. */
export function getClaude(): Anthropic | null {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  client ??= new Anthropic();
  return client;
}

export function jsonError(status: number, error: string, message?: string): Response {
  return Response.json({ error, message }, { status });
}

export const missingKeyResponse = () =>
  jsonError(503, 'missing-key', 'Chưa cấu hình ANTHROPIC_API_KEY trên server.');

/**
 * Chuyển luồng Claude thành Server-Sent Events theo đúng định dạng mà các panel phía trình duyệt đang đọc:
 *   data: {"delta":{"text":"..."}}\n\n   …   data: [DONE]\n\n
 * Chỉ chuyển phần văn bản; khối suy nghĩ (thinking) không gửi ra ngoài.
 */
export function streamToSse(
  params: Anthropic.MessageCreateParamsNonStreaming,
  signal?: AbortSignal,
): Response {
  const claude = getClaude();
  if (!claude) return missingKeyResponse();
  const encoder = new TextEncoder();
  const send = (controller: ReadableStreamDefaultController<Uint8Array>, payload: unknown) =>
    controller.enqueue(encoder.encode(`data: ${typeof payload === 'string' ? payload : JSON.stringify(payload)}\n\n`));

  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const stream = claude.messages.stream(params, { signal });
      try {
        for await (const event of stream) {
          if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
            send(controller, { delta: { text: event.delta.text } });
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === 'refusal') {
          send(controller, { delta: { text: '\n\n_(AI từ chối trả lời yêu cầu này.)_' } });
        } else if (final.stop_reason === 'max_tokens') {
          send(controller, { delta: { text: '\n\n_(Câu trả lời bị cắt do quá dài.)_' } });
        }
      } catch (err) {
        if (!signal?.aborted) {
          console.error('[claude] stream error', err);
          const msg =
            err instanceof Anthropic.RateLimitError
              ? 'AI đang quá tải, vui lòng thử lại sau ít phút.'
              : err instanceof Anthropic.AuthenticationError
                ? 'ANTHROPIC_API_KEY không hợp lệ.'
                : 'Có lỗi khi gọi AI, vui lòng thử lại.';
          send(controller, { delta: { text: `\n\n⚠️ ${msg}` } });
        }
      } finally {
        send(controller, '[DONE]');
        controller.close();
      }
    },
    cancel() {
      /* client ngắt kết nối: signal của request sẽ hủy luồng Claude */
    },
  });

  return new Response(body, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}

// ─── Giới hạn tần suất đơn giản theo IP (bộ nhớ trong tiến trình) ───────────────
const hits = new Map<string, number[]>();

export function rateLimited(req: Request, max = 20, windowMs = 10 * 60_000): boolean {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'local';
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
  if (list.length >= max) {
    hits.set(ip, list);
    return true;
  }
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return false;
}

export const tooManyResponse = () => jsonError(429, 'rate-limited', 'Bạn gửi quá nhiều yêu cầu, vui lòng thử lại sau.');

/** Lọc lịch sử hội thoại do client gửi: chỉ user/assistant, chuỗi, giới hạn độ dài. */
export function sanitizeMessages(raw: unknown, maxMessages = 30, maxChars = 8000): Anthropic.MessageParam[] | null {
  if (!Array.isArray(raw)) return null;
  const msgs: Anthropic.MessageParam[] = [];
  for (const m of raw.slice(-maxMessages)) {
    if (!m || typeof m !== 'object') continue;
    const role = (m as { role?: unknown }).role;
    const content = (m as { content?: unknown }).content;
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string' || !content.trim()) continue;
    const text = content.slice(0, maxChars);
    const last = msgs[msgs.length - 1];
    if (last && last.role === role) last.content = `${last.content as string}\n\n${text}`;
    else msgs.push({ role, content: text });
  }
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return null;
  return msgs;
}

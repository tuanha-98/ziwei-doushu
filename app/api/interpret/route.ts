import { CLAUDE_MODEL, getClaude, jsonError, missingKeyResponse, rateLimited, sanitizeMessages, streamToSse, tooManyResponse } from '@/lib/ai/claude';
import { describeChart, rebuildChart } from '@/lib/ai/chart-context';
import { INTERPRET_SYSTEM } from '@/lib/ai/prompts';

/** Phản hồi AI dài và chạy dạng luồng — cho phép tới 5 phút trên nền tảng serverless. */
export const maxDuration = 300;

/**
 * POST /api/interpret
 * body: { chart: ZiweiChart (chỉ dùng chart.birthInfo), messages: {role, content}[] }
 * trả về: SSE `data: {"delta":{"text":"…"}}` … `data: [DONE]`
 */
export async function POST(req: Request) {
  if (!getClaude()) return missingKeyResponse();
  if (rateLimited(req, 30)) return tooManyResponse();

  let body: { chart?: unknown; messages?: unknown };
  try {
    body = await req.json();
  } catch {
    return jsonError(400, 'bad-json');
  }

  let chartText: string;
  try {
    chartText = describeChart(rebuildChart(body.chart));
  } catch {
    return jsonError(400, 'bad-chart', 'Thông tin lá số không hợp lệ.');
  }

  const messages = sanitizeMessages(body.messages);
  if (!messages) return jsonError(400, 'bad-messages', 'Thiếu câu hỏi.');

  return streamToSse(
    {
      model: CLAUDE_MODEL,
      max_tokens: 8000,
      thinking: { type: 'adaptive' },
      output_config: { effort: 'medium' },
      system: [
        { type: 'text', text: INTERPRET_SYSTEM },
        // Lá số đặt riêng một khối có cache: các lượt hỏi tiếp trên cùng lá số dùng lại được.
        { type: 'text', text: chartText, cache_control: { type: 'ephemeral' } },
      ],
      messages,
    },
    req.signal,
  );
}

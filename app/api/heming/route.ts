import { CLAUDE_MODEL, getClaude, jsonError, missingKeyResponse, rateLimited, streamToSse, tooManyResponse } from '@/lib/ai/claude';
import { describeChart, rebuildChart } from '@/lib/ai/chart-context';
import { HEMING_DEFAULT_QUESTION, HEMING_SYSTEM } from '@/lib/ai/prompts';

/** Phản hồi AI dài và chạy dạng luồng — cho phép tới 5 phút trên nền tảng serverless. */
export const maxDuration = 300;

/**
 * POST /api/heming — xem hợp hôn hai lá số.
 * body: { chartA, chartB, question? } → SSE cùng định dạng /api/interpret
 */
export async function POST(req: Request) {
  if (!getClaude()) return missingKeyResponse();
  if (rateLimited(req, 15)) return tooManyResponse();

  let body: { chartA?: unknown; chartB?: unknown; question?: unknown };
  try {
    body = await req.json();
  } catch {
    return jsonError(400, 'bad-json');
  }

  let context: string;
  try {
    context = [describeChart(rebuildChart(body.chartA), 'Người A'), describeChart(rebuildChart(body.chartB), 'Người B')].join('\n\n');
  } catch {
    return jsonError(400, 'bad-chart', 'Thông tin lá số không hợp lệ.');
  }

  const question =
    typeof body.question === 'string' && body.question.trim() ? body.question.trim().slice(0, 2000) : HEMING_DEFAULT_QUESTION;

  return streamToSse(
    {
      model: CLAUDE_MODEL,
      max_tokens: 10000,
      thinking: { type: 'adaptive' },
      output_config: { effort: 'medium' },
      system: [
        { type: 'text', text: HEMING_SYSTEM },
        { type: 'text', text: context },
      ],
      messages: [{ role: 'user', content: question }],
    },
    req.signal,
  );
}

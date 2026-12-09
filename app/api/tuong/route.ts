import type Anthropic from '@anthropic-ai/sdk';
import { CLAUDE_MODEL, getClaude, jsonError, missingKeyResponse, rateLimited, streamToSse, tooManyResponse } from '@/lib/ai/claude';
import { describeChart, rebuildChart } from '@/lib/ai/chart-context';
import { TUONG_SYSTEM } from '@/lib/ai/prompts';

/** Phản hồi AI dài và chạy dạng luồng — cho phép tới 5 phút trên nền tảng serverless. */
export const maxDuration = 300;

const MEDIA_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'] as const;
type MediaType = (typeof MEDIA_TYPES)[number];
/** Claude nhận tối đa 5 MB mỗi ảnh; base64 lớn hơn bản gốc khoảng 4/3. */
const MAX_BASE64 = Math.floor((5 * 1024 * 1024 * 4) / 3);

interface ImageInput {
  data?: unknown;
  mediaType?: unknown;
  label?: unknown;
}

/**
 * POST /api/tuong — xem tướng mặt / chỉ tay từ ảnh.
 * body: {
 *   kind: 'face' | 'palm',
 *   images: { data: base64 (không có tiền tố data:), mediaType, label? }[]  (1–2 ảnh),
 *   gender?: 'male' | 'female', age?: number,
 *   chart?: { birthInfo }   — nếu có thì đối chiếu với lá số Tử Vi,
 *   question?: string
 * }
 * Ảnh chỉ chuyển thẳng tới Claude để phân tích, server không lưu lại.
 */
export async function POST(req: Request) {
  if (!getClaude()) return missingKeyResponse();
  if (rateLimited(req, 10)) return tooManyResponse();

  let body: { kind?: unknown; images?: unknown; gender?: unknown; age?: unknown; chart?: unknown; question?: unknown };
  try {
    body = await req.json();
  } catch {
    return jsonError(400, 'bad-json', 'Dữ liệu gửi lên không hợp lệ hoặc ảnh quá lớn.');
  }

  const kind = body.kind === 'palm' ? 'palm' : body.kind === 'face' ? 'face' : null;
  if (!kind) return jsonError(400, 'bad-kind');

  if (!Array.isArray(body.images) || body.images.length < 1 || body.images.length > 2) {
    return jsonError(400, 'bad-images', 'Cần 1–2 ảnh.');
  }

  const content: Anthropic.ContentBlockParam[] = [];
  for (const [i, raw] of (body.images as ImageInput[]).entries()) {
    const data = typeof raw?.data === 'string' ? raw.data.replace(/^data:[^,]*,/, '') : '';
    const mediaType = MEDIA_TYPES.includes(raw?.mediaType as MediaType) ? (raw.mediaType as MediaType) : null;
    if (!data || !mediaType || !/^[A-Za-z0-9+/=\s]+$/.test(data.slice(0, 200))) {
      return jsonError(400, 'bad-image', `Ảnh ${i + 1} không đúng định dạng (JPEG, PNG, WebP).`);
    }
    if (data.length > MAX_BASE64) return jsonError(413, 'image-too-large', `Ảnh ${i + 1} vượt quá 5 MB.`);
    const label = typeof raw.label === 'string' ? raw.label.slice(0, 60) : `Ảnh ${i + 1}`;
    content.push({ type: 'text', text: `${label}:` });
    content.push({ type: 'image', source: { type: 'base64', media_type: mediaType, data } });
  }

  const facts: string[] = [];
  if (body.gender === 'male' || body.gender === 'female') facts.push(`Giới tính: ${body.gender === 'male' ? 'Nam' : 'Nữ'}`);
  const age = Number(body.age);
  if (Number.isFinite(age) && age > 0 && age < 120) facts.push(`Tuổi: ${Math.round(age)}`);

  let chartText = '';
  if (body.chart) {
    try {
      chartText = describeChart(rebuildChart(body.chart), 'Lá số Tử Vi của người được xem tướng');
    } catch {
      /* lá số lỗi thì chỉ xem tướng */
    }
  }

  const task =
    kind === 'face'
      ? 'Hãy xem tướng mặt cho người trong ảnh: ngũ hình (dáng mặt thuộc hành gì), tam đình (thượng – trung – hạ đình), ngũ quan (mày, mắt, mũi, miệng, tai) và các cung trên mặt nhìn thấy được (Mệnh cung ở ấn đường, Quan Lộc, Tài Bạch ở mũi, Phu Thê ở đuôi mắt, Điền Trạch…).'
      : 'Hãy xem chỉ tay cho bàn tay trong ảnh: hình bàn tay theo ngũ hành, ngón tay, các gò (gò Kim Tinh, Mộc Tinh, Thổ Tinh, Thái Dương, Thủy Tinh, Thái Âm…), và các đường chính: Sinh đạo, Trí đạo, Tâm đạo, đường Sự nghiệp (Định mệnh), đường Thái Dương, đường Hôn nhân nếu thấy. Nếu biết là tay trái hay phải thì nói ý nghĩa tương ứng (tay bẩm sinh / tay hậu thiên).';

  const question = typeof body.question === 'string' && body.question.trim() ? `\nCâu hỏi thêm của người dùng: ${body.question.trim().slice(0, 1000)}` : '';
  content.push({
    type: 'text',
    text: [task, facts.length ? `Thông tin người dùng cung cấp: ${facts.join('; ')}.` : '', chartText ? 'Có kèm lá số Tử Vi trong chỉ dẫn hệ thống — hãy đối chiếu "mệnh tướng đồng tham".' : '', question]
      .filter(Boolean)
      .join('\n'),
  });

  return streamToSse(
    {
      model: CLAUDE_MODEL,
      max_tokens: 10000,
      thinking: { type: 'adaptive' },
      output_config: { effort: 'high' },
      system: chartText ? `${TUONG_SYSTEM}\n\n${chartText}` : TUONG_SYSTEM,
      messages: [{ role: 'user', content }],
    },
    req.signal,
  );
}

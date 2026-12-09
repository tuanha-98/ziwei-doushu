'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import BirthForm, { type BirthFormState } from '@/components/BirthForm';
import MarkdownLite from '@/components/MarkdownLite';
import { formToBirthInfo } from '@/lib/ziwei/share';

type Kind = 'face' | 'palm';

interface Slot {
  id: string;
  label: string;
  hint: string;
  required?: boolean;
  capture: 'user' | 'environment';
}

const SLOTS: Record<Kind, Slot[]> = {
  face: [
    { id: 'front', label: 'Ảnh chính diện', hint: 'Nhìn thẳng, đủ sáng, lộ trán và tai, không đeo kính râm/khẩu trang', required: true, capture: 'user' },
    { id: 'side', label: 'Ảnh nghiêng (tùy chọn)', hint: 'Nghiêng 3/4 hoặc 90°, giúp xem mũi, cằm, tai', capture: 'user' },
  ],
  palm: [
    { id: 'left', label: 'Tay trái', hint: 'Mở phẳng lòng bàn tay, chụp gần, đủ sáng để thấy rõ các đường chỉ', capture: 'environment' },
    { id: 'right', label: 'Tay phải', hint: 'Tay trái xem bẩm sinh, tay phải xem hậu thiên (người thuận tay phải)', capture: 'environment' },
  ],
};

interface Picked {
  dataUrl: string;
  base64: string;
  mediaType: 'image/jpeg';
  sizeKb: number;
}

/** Cạnh dài tối đa khi gửi lên — Claude tự thu nhỏ ảnh lớn hơn mức này nên gửi to hơn chỉ tốn băng thông. */
const MAX_EDGE = 1568;

/** Thu nhỏ + nén lại thành JPEG. Vẽ qua canvas cũng xóa luôn EXIF (vị trí GPS, thiết bị…). */
async function prepareImage(file: File): Promise<Picked> {
  if (!file.type.startsWith('image/')) throw new Error('Tệp không phải ảnh.');
  if (file.size > 25 * 1024 * 1024) throw new Error('Ảnh quá lớn (tối đa 25 MB).');
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new Error('Không đọc được ảnh này (thử ảnh JPEG/PNG khác).');
  }
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Trình duyệt không hỗ trợ xử lý ảnh.');
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
  const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
  return { dataUrl, base64, mediaType: 'image/jpeg', sizeKb: Math.round((base64.length * 3) / 4 / 1024) };
}

export default function TuongPage() {
  const router = useRouter();

  const [kind, setKind] = useState<Kind>('face');
  const [images, setImages] = useState<Record<string, Picked | undefined>>({});
  const [imgError, setImgError] = useState<string | null>(null);
  const [gender, setGender] = useState<'' | 'male' | 'female'>('');
  const [age, setAge] = useState('');
  const [question, setQuestion] = useState('');
  const [withChart, setWithChart] = useState(false);
  const [birthForm, setBirthForm] = useState<BirthFormState | null>(null);
  const [consent, setConsent] = useState(false);

  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const switchKind = (k: Kind) => {
    if (k === kind) return;
    abortRef.current?.abort();
    setKind(k);
    setImages({});
    setResult('');
    setError(null);
    setImgError(null);
  };

  const onPick = useCallback(async (slot: string, file: File | undefined) => {
    if (!file) return;
    setImgError(null);
    try {
      const picked = await prepareImage(file);
      setImages((prev) => ({ ...prev, [slot]: picked }));
    } catch (e) {
      setImgError(e instanceof Error ? e.message : 'Không xử lý được ảnh.');
    }
  }, []);

  const slots = SLOTS[kind];
  const chosen = slots.filter((s) => images[s.id]);
  const missingRequired = slots.some((s) => s.required && !images[s.id]);
  const birthReady = !!(birthForm && birthForm.year && birthForm.month && birthForm.day);
  const canSubmit = !loading && consent && chosen.length > 0 && !missingRequired && (!withChart || birthReady);

  const submit = async () => {
    if (!canSubmit) return;
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setLoading(true);
    setResult('');
    setError(null);

    const payload: Record<string, unknown> = {
      kind,
      images: chosen.map((s) => ({ data: images[s.id]!.base64, mediaType: images[s.id]!.mediaType, label: s.label.replace(' (tùy chọn)', '') })),
      gender: gender || undefined,
      age: age ? Number(age) : undefined,
      question: question.trim() || undefined,
    };
    if (withChart && birthForm) {
      const info = formToBirthInfo(birthForm);
      payload.chart = { birthInfo: info };
      payload.gender ??= info.gender;
    }

    try {
      const res = await fetch('/api/tuong', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) {
        const j = await res.json().catch(() => null);
        if (res.status === 503) throw new Error('AI chưa được cấu hình. Hãy đặt ANTHROPIC_API_KEY trong file .env.local rồi khởi động lại server.');
        if (res.status === 429) throw new Error('Bạn gửi quá nhiều yêu cầu, vui lòng thử lại sau ít phút.');
        throw new Error(j?.message || 'Không gửi được ảnh, vui lòng thử lại.');
      }
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let text = '';
      let pending = '';
      outer: while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        pending += decoder.decode(value, { stream: true });
        const lines = pending.split('\n');
        pending = lines.pop() ?? '';
        for (const raw of lines) {
          const line = raw.endsWith('\r') ? raw.slice(0, -1) : raw;
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6);
          if (data === '[DONE]') break outer;
          try {
            text += JSON.parse(data).delta?.text ?? '';
            setResult(text);
          } catch { /* bỏ qua dòng hỏng */ }
        }
      }
    } catch (e) {
      if (!ctrl.signal.aborted) setError(e instanceof Error ? e.message : 'Có lỗi xảy ra.');
    } finally {
      if (abortRef.current === ctrl) setLoading(false);
    }
  };

  const card: React.CSSProperties = {
    background: 'var(--bg-card)',
    border: '1px solid var(--bdr-med)',
    boxShadow: 'var(--sh-xs)',
    borderRadius: '16px',
    padding: '20px',
  };
  const label: React.CSSProperties = { display: 'block', fontSize: '11px', color: 'var(--tx-3)', marginBottom: '6px' };
  const input: React.CSSProperties = {
    width: '100%', padding: '9px 12px', borderRadius: '12px', fontSize: '13px', outline: 'none',
    background: 'var(--bg-1)',
    border: '1px solid var(--bdr-heavy)',
    color: 'var(--tx-0)',
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-0)' }}>
      <header style={{
        position: 'sticky', top: 0, zIndex: 50,
        background: 'color-mix(in srgb, var(--bg-0) 90%, transparent)',
        backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--bdr)',
        display: 'flex', alignItems: 'center', padding: '0 20px', height: '52px', gap: '14px',
      }}>
        <button onClick={() => router.push('/')} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: 'var(--tx-3)', background: 'none', border: 'none', cursor: 'pointer' }}>
          <span style={{ fontSize: '16px' }}>‹</span><span>Trang chủ</span>
        </button>
        <div style={{ width: '1px', height: '20px', background: 'var(--bdr-med)' }} />
        <span style={{ fontSize: '13px', color: 'var(--ac)', fontWeight: 500 }}>Xem tướng</span>
        <div style={{ flex: 1 }} />
        <button onClick={() => router.push('/chart')} style={{ fontSize: '12px', color: 'var(--tx-3)', background: 'none', border: 'none', cursor: 'pointer' }}>
          Lập lá số →
        </button>
      </header>

      <main style={{ maxWidth: '880px', margin: '0 auto', padding: '28px 20px 80px' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <h1 style={{ fontSize: '22px', fontWeight: 600, color: 'var(--tx-0)', marginBottom: '8px' }}>Xem tướng mặt &amp; chỉ tay bằng AI</h1>
          <p style={{ fontSize: '13px', color: 'var(--tx-3)', lineHeight: 1.7, maxWidth: '620px', margin: '0 auto' }}>
            Tải ảnh lên, AI quan sát và luận theo nhân tướng học phương Đông. Có thể kèm ngày giờ sinh để đối chiếu với lá số Tử Vi — đúng tinh thần
            {' '}<em>«mệnh tướng đồng tham»</em> của Thầy Nghê Hải Hạ.
          </p>
        </div>

        {/* Chọn loại */}
        <div role="tablist" style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '20px' }}>
          {([['face', '🙂 Tướng mặt'], ['palm', '✋ Chỉ tay']] as const).map(([k, text]) => (
            <button key={k} role="tab" aria-selected={kind === k} onClick={() => switchKind(k)}
              style={{
                padding: '9px 22px', borderRadius: '999px', fontSize: '13px', cursor: 'pointer',
                border: `1px solid ${kind === k ? 'var(--ac)' : 'var(--bdr-med)'}`,
                background: kind === k ? 'var(--ac-bg)' : 'transparent',
                color: kind === k ? 'var(--ac)' : 'var(--tx-2)', fontWeight: kind === k ? 600 : 400,
              }}>
              {text}
            </button>
          ))}
        </div>

        {/* Ảnh */}
        <section style={{ ...card, marginBottom: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
            {slots.map((s) => {
              const img = images[s.id];
              return (
                <div key={s.id}>
                  <span style={label}>{s.label}{s.required ? ' *' : ''}</span>
                  <label style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative',
                    aspectRatio: kind === 'face' ? '3 / 4' : '4 / 5', maxHeight: '320px', width: '100%',
                    borderRadius: '14px', overflow: 'hidden', cursor: 'pointer',
                    border: `1.5px dashed ${img ? 'var(--ac-bdr)' : 'var(--bdr-heavy)'}`,
                    background: 'var(--bg-1)',
                  }}>
                    {img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={img.dataUrl} alt={s.label} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <span style={{ textAlign: 'center', fontSize: '12px', color: 'var(--tx-3)', padding: '16px', lineHeight: 1.6 }}>
                        <span style={{ fontSize: '28px', display: 'block', marginBottom: '6px', opacity: 0.6 }}>{kind === 'face' ? '📷' : '🖐'}</span>
                        Chạm để chụp hoặc chọn ảnh
                        <br /><span style={{ fontSize: '11px', opacity: 0.8 }}>{s.hint}</span>
                      </span>
                    )}
                    <input type="file" accept="image/*" capture={s.capture}
                      onChange={(e) => { onPick(s.id, e.target.files?.[0]); e.target.value = ''; }}
                      style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }} aria-label={s.label} />
                  </label>
                  {img && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--tx-3)', marginTop: '4px' }}>
                      <span>{img.sizeKb} KB · đã xóa dữ liệu EXIF</span>
                      <button onClick={() => setImages((p) => ({ ...p, [s.id]: undefined }))} style={{ background: 'none', border: 'none', color: 'var(--ji)', cursor: 'pointer', fontSize: '11px' }}>Xóa</button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {imgError && <p style={{ color: 'var(--ji)', fontSize: '12px', marginTop: '10px' }}>✕ {imgError}</p>}
          {kind === 'palm' && <p style={{ fontSize: '11px', color: 'var(--tx-3)', marginTop: '10px' }}>Cần ít nhất một bàn tay; có cả hai tay thì luận đầy đủ hơn.</p>}
        </section>

        {/* Thông tin thêm */}
        <section style={{ ...card, marginBottom: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', marginBottom: '12px' }}>
            <div>
              <span style={label}>Giới tính (tùy chọn)</span>
              <select value={gender} onChange={(e) => setGender(e.target.value as typeof gender)} style={input} disabled={withChart}>
                <option value="">Không nêu</option>
                <option value="male">Nam</option>
                <option value="female">Nữ</option>
              </select>
            </div>
            <div>
              <span style={label}>Tuổi (tùy chọn)</span>
              <input type="number" min={1} max={119} inputMode="numeric" value={age} onChange={(e) => setAge(e.target.value)} style={input} placeholder="VD: 25" />
            </div>
          </div>
          <span style={label}>Muốn hỏi thêm điều gì? (tùy chọn)</span>
          <textarea value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={1000} rows={2}
            placeholder="VD: Tướng này hợp làm kinh doanh không? Đường tình duyên ra sao?" style={{ ...input, resize: 'vertical', lineHeight: 1.6 }} />

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '14px', cursor: 'pointer', fontSize: '13px', color: 'var(--tx-1)' }}>
            <input type="checkbox" checked={withChart} onChange={(e) => setWithChart(e.target.checked)} />
            Đối chiếu với lá số Tử Vi (nhập ngày giờ sinh)
          </label>
          {withChart && (
            <div style={{ marginTop: '12px' }}>
              <BirthForm hideSubmit onSubmit={() => {}} onFormSave={setBirthForm} />
            </div>
          )}
        </section>

        {/* Đồng ý + gửi */}
        <section style={{ ...card, marginBottom: '20px' }}>
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', cursor: 'pointer', fontSize: '12px', color: 'var(--tx-2)', lineHeight: 1.6 }}>
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} style={{ marginTop: '3px' }} />
            <span>
              Tôi đồng ý gửi ảnh tới dịch vụ AI (Anthropic Claude) để phân tích. Ảnh được nén và xóa EXIF ngay trên máy, chỉ dùng cho lần xem này và
              {' '}<strong>không lưu trên máy chủ</strong>. Nếu ảnh có người khác, tôi đã được họ cho phép. Kết quả mang tính tham khảo theo văn hóa truyền thống.
            </span>
          </label>
          <button onClick={submit} disabled={!canSubmit}
            style={{
              width: '100%', marginTop: '14px', padding: '13px', borderRadius: '14px', border: 'none', fontSize: '14px', fontWeight: 600,
              cursor: canSubmit ? 'pointer' : 'not-allowed',
              background: canSubmit ? 'var(--ac)' : 'var(--bdr-med)',
              color: canSubmit ? 'var(--bg-0)' : 'var(--tx-3)',
            }}>
            {loading ? 'AI đang quan sát và luận giải…' : kind === 'face' ? 'Xem tướng mặt' : 'Xem chỉ tay'}
          </button>
          {!canSubmit && !loading && (
            <p style={{ fontSize: '11px', color: 'var(--tx-3)', marginTop: '8px', textAlign: 'center' }}>
              {chosen.length === 0 || missingRequired ? (kind === 'face' ? 'Cần ảnh chính diện.' : 'Cần ít nhất một ảnh bàn tay.')
                : withChart && !birthReady ? 'Điền ngày sinh để đối chiếu lá số, hoặc bỏ chọn ô đối chiếu.'
                : !consent ? 'Vui lòng đánh dấu đồng ý ở trên.' : ''}
            </p>
          )}
        </section>

        {/* Kết quả */}
        <div ref={resultRef}>
          {error && <div style={{ ...card, borderColor: 'var(--ji)', color: 'var(--ji)', fontSize: '13px' }}>✕ {error}</div>}
          {(result || loading) && !error && (
            <section style={card}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '12px', color: 'var(--ac)', fontWeight: 600 }}>Kết quả luận {kind === 'face' ? 'tướng mặt' : 'chỉ tay'}</span>
                {loading && <button onClick={() => abortRef.current?.abort()} style={{ fontSize: '11px', background: 'none', border: '1px solid var(--bdr-med)', borderRadius: '8px', padding: '2px 8px', color: 'var(--tx-3)', cursor: 'pointer' }}>Dừng</button>}
              </div>
              {result ? <MarkdownLite text={result} streaming={loading} /> : <p style={{ fontSize: '13px', color: 'var(--tx-3)' }}>Đang phân tích ảnh, thường mất 20–60 giây…</p>}
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

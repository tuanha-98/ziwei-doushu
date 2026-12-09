/**
 * /library/search?q=xxx — 搜索结果页
 */

import Link from 'next/link';
import { searchClassics, getParagraphById } from '@/lib/classics';
import { STAR_VI, PALACE_VI, MISC_VI } from '@/lib/i18n/vi';
import { bookTitleVi, chapterVi, CLASSICAL_NOTE } from '../vi';

export const metadata = {
  title: 'Tìm kiếm · Kho cổ thư nguyên điển',
};

// Cho phép gõ tên tiếng Việt (vd. "Thất Sát", "cung Phu Thê") — đổi ngược sang chữ Hán để tra nguyên văn.
const EXTRA_VI: Record<string, string> = {
  七杀朝斗: 'Thất Sát triều Đẩu', 双禄朝垣: 'Song Lộc triều viên', 机月同梁: 'Cơ Nguyệt Đồng Lương', 杀破狼: 'Sát Phá Lang',
};
const normVi = (s: string) => s.normalize('NFC').toLowerCase().replace(/^cung\s+/, '').replace(/\s+/g, ' ').trim();
const VI_TO_ZH = new Map<string, string>();
for (const dict of [EXTRA_VI, STAR_VI, PALACE_VI, MISC_VI]) {
  for (const [zh, vi] of Object.entries(dict)) {
    const k = normVi(vi);
    if (!VI_TO_ZH.has(k)) VI_TO_ZH.set(k, zh);
  }
}
function toZhQuery(q: string): string {
  if (/[\u4e00-\u9fa5]/.test(q)) return q;
  return VI_TO_ZH.get(normVi(q)) ?? q;
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const sp = await searchParams;
  const q = sp.q?.trim() || '';
  const zhQuery = q ? toZhQuery(q) : '';
  const hits = zhQuery ? searchClassics(zhQuery, 50) : [];

  return (
    <div style={{ background: 'var(--bg-page)', minHeight: '100vh' }}>
      <div className="px-6 py-4 flex items-center justify-between"
        style={{ borderBottom: '1px solid rgba(184,146,42,0.15)', background: 'var(--bg-page)' }}>
        <Link href="/library" style={{ fontSize: '12px', color: 'var(--ac)', letterSpacing: '0.3em', textDecoration: 'none' }}>
          ← Kho cổ thư
        </Link>
        <div style={{ fontSize: '12px', color: 'var(--tx-3)', letterSpacing: '0.2em' }}>
          Kết quả tìm kiếm
        </div>
        <Link href="/" style={{ fontSize: '12px', color: 'var(--ac)', letterSpacing: '0.2em', textDecoration: 'none' }}>
          Trang chủ →
        </Link>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-12">
        <div className="text-center mb-10">
          <div style={{ fontSize: '13px', color: 'var(--tx-3)', letterSpacing: '0.15em', marginBottom: '4px' }}>
            Từ khóa tìm kiếm
          </div>
          <h1 style={{ fontSize: 'clamp(22px, 3.5vw, 32px)', fontWeight: 700, color: 'var(--tx-0)', letterSpacing: '0.1em' }}>
            “{q || '(trống)'}”
          </h1>
          <div style={{ fontSize: '12px', color: 'var(--tx-3)', marginTop: '8px' }}>
            Tìm thấy <strong style={{ color: 'var(--ac)' }}>{hits.length}</strong> đoạn nguyên văn cổ thư phù hợp
            {zhQuery && zhQuery !== q && <> (tra theo chữ Hán: <span style={{ color: 'var(--ac)' }}>{zhQuery}</span>)</>}
          </div>
          {hits.length > 0 && (
            <div style={{ fontSize: '11px', color: 'var(--tx-3)', marginTop: '6px' }}>{CLASSICAL_NOTE}</div>
          )}
        </div>

        {hits.length === 0 ? (
          <div style={{
            background: 'var(--bg-card)',
            padding: '40px 20px',
            borderRadius: '12px',
            textAlign: 'center',
            color: 'var(--tx-2)',
            border: '1px solid rgba(184,146,42,0.15)',
          }}>
            <div style={{ fontSize: '40px', marginBottom: '12px', opacity: 0.4 }}>📜</div>
            {q ? (
              <>
                <div style={{ fontSize: '14px', marginBottom: '6px' }}>Chưa tìm thấy từ khóa này trong các cổ thư đã thu thập</div>
                <div style={{ fontSize: '11px', color: 'var(--tx-3)', lineHeight: 1.7 }}>
                  Nội dung đang được bổ sung liên tục. Nguyên văn là Hán văn — hãy thử tìm bằng chữ Hán hoặc tên sao/cung tiếng Việt:<br />
                  <span style={{ color: 'var(--ac)' }}>七杀朝斗 / 双禄朝垣 / 化忌 / Tử Vi / cung Mệnh / Cơ Nguyệt Đồng Lương</span>
                </div>
              </>
            ) : (
              <div style={{ fontSize: '13px' }}>Vui lòng nhập từ khóa cần tìm</div>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {hits.map((hit, i) => {
              const ctx = getParagraphById(hit.paragraphId);
              const chapterIdx = ctx?.chapterIdx ?? 0;
              return (
                <Link
                  key={i}
                  href={`/library/${hit.bookSlug}/${chapterIdx}#${hit.paragraphId}`}
                  style={{
                    display: 'block',
                    background: 'var(--bg-card)',
                    padding: '16px 20px',
                    borderRadius: '10px',
                    border: '1px solid rgba(184,146,42,0.18)',
                    textDecoration: 'none',
                    color: 'inherit',
                    transition: 'border-color 0.15s',
                  }}
                >
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '11px',
                    color: 'var(--tx-3)',
                    marginBottom: '8px',
                    letterSpacing: '0.1em',
                  }}>
                    <span style={{ color: 'var(--ac)', fontWeight: 600 }}>«{bookTitleVi(hit.bookSlug, hit.bookTitle)}»</span>
                    <span style={{ opacity: 0.5 }}>·</span>
                    <span>{chapterVi(hit.chapterTitle)}</span>
                  </div>
                  <div
                    style={{
                      fontSize: '14px',
                      color: 'var(--tx-0)',
                      lineHeight: 1.9,
                      letterSpacing: '0.02em',
                    }}
                    dangerouslySetInnerHTML={{ __html: hit.snippet }}
                  />
                </Link>
              );
            })}
          </div>
        )}
      </div>

      <style>{`
        mark { background: rgba(184,146,42,0.3); color: #8b6a14; padding: 0 2px; border-radius: 2px; font-weight: 600; }
      `}</style>
    </div>
  );
}

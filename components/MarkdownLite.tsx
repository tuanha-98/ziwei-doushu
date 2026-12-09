'use client';
import { Fragment, type ReactNode } from 'react';

/** Inline: **đậm**, *nghiêng* / _nghiêng_, `code`. Không dùng innerHTML. */
function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*(.+?)\*\*|`([^`]+)`|\*([^*\s][^*]*?)\*|_([^_\s][^_]*?)_)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = `${keyBase}-${i++}`;
    if (m[2] !== undefined) out.push(<strong key={k} style={{ color: 'var(--tx-0)', fontWeight: 600 }}>{m[2]}</strong>);
    else if (m[3] !== undefined) out.push(<code key={k} style={{ fontSize: '0.92em', opacity: 0.85 }}>{m[3]}</code>);
    else out.push(<em key={k}>{m[4] ?? m[5]}</em>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/**
 * Hiển thị Markdown đơn giản cho câu trả lời AI: tiêu đề #/##/###, **【Tiêu đề】**, gạch đầu dòng, danh sách số,
 * trích dẫn >, đường kẻ ---, đậm/nghiêng.
 */
export default function MarkdownLite({ text, streaming }: { text: string; streaming?: boolean }) {
  const lines = text.split('\n');
  const blocks: ReactNode[] = [];
  let list: { ordered: boolean; items: ReactNode[] } | null = null;

  const flush = () => {
    if (!list) return;
    const Tag = list.ordered ? 'ol' : 'ul';
    blocks.push(
      <Tag key={`l${blocks.length}`} style={{ margin: '2px 0 6px', paddingLeft: '20px', listStyle: list.ordered ? 'decimal' : 'disc' }}>
        {list.items}
      </Tag>,
    );
    list = null;
  };

  lines.forEach((raw, idx) => {
    const line = raw.replace(/\s+$/, '');
    const k = `b${idx}`;
    const md = line.match(/^(#{1,4})\s+(.*)$/);
    const bracket = line.match(/^\*\*【(.+?)】\*\*$/);
    const heading = md ? { level: md[1].length, text: md[2] } : bracket ? { level: 3, text: bracket[1] } : null;
    const bullet = line.match(/^\s*[-*•]\s+(.*)$/);
    const num = line.match(/^\s*\d+[.)]\s+(.*)$/);

    if (heading) {
      flush();
      blocks.push(
        <div key={k} style={{ fontSize: heading.level <= 2 ? '15px' : '13.5px', fontWeight: 600, color: 'var(--ac)', margin: '14px 0 4px' }}>
          {inline(heading.text, k)}
        </div>,
      );
    } else if (bullet || num) {
      const ordered = !!num && !bullet;
      if (!list || list.ordered !== ordered) {
        flush();
        list = { ordered, items: [] };
      }
      list.items.push(
        <li key={k} style={{ fontSize: '13.5px', lineHeight: 1.75, color: 'var(--tx-2)' }}>
          {inline((bullet ?? num)![1], k)}
        </li>,
      );
    } else if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) {
      flush();
      blocks.push(<hr key={k} style={{ border: 0, borderTop: '1px solid var(--bdr-med)', margin: '12px 0' }} />);
    } else if (line.startsWith('>')) {
      flush();
      blocks.push(
        <div key={k} style={{ borderLeft: '3px solid var(--ac-bdr)', paddingLeft: '10px', fontSize: '13px', color: 'var(--tx-3)', lineHeight: 1.7 }}>
          {inline(line.replace(/^>\s?/, ''), k)}
        </div>,
      );
    } else if (!line.trim()) {
      flush();
      blocks.push(<div key={k} style={{ height: '6px' }} />);
    } else {
      flush();
      blocks.push(
        <p key={k} style={{ fontSize: '13.5px', lineHeight: 1.8, color: 'var(--tx-2)', margin: 0 }}>
          {inline(line, k)}
        </p>,
      );
    }
  });
  flush();

  return (
    <div>
      {blocks.map((b, i) => <Fragment key={i}>{b}</Fragment>)}
      {streaming && <span style={{ display: 'inline-block', width: '7px', height: '14px', background: 'var(--ac)', opacity: 0.6, marginLeft: '2px', verticalAlign: 'middle' }} className="animate-pulse" />}
    </div>
  );
}

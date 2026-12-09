import 'server-only';
import { generateChart } from '@/lib/ziwei/algorithm';
import { detectPatterns } from '@/lib/ziwei/patterns';
import { getSiHuaByStem, getLiuNianSiHua } from '@/lib/ziwei/sihua';
import type { BirthInfo, ZiweiChart, Palace } from '@/lib/ziwei/types';
import { starName, palaceName, sihuaName, brightnessName, ganzhi, term, tx, STEMS_VI, BRANCHES_VI } from '@/lib/i18n/vi';

/**
 * Lập lại lá số trên server từ birthInfo người dùng gửi lên.
 * Không tin `chart` do trình duyệt gửi (có thể bị sửa / chèn chữ vào prompt) — chỉ lấy thông số sinh.
 */
export function rebuildChart(raw: unknown): ZiweiChart {
  const src = (raw && typeof raw === 'object' ? (raw as { birthInfo?: unknown }).birthInfo ?? raw : null) as Partial<BirthInfo> | null;
  if (!src) throw new RangeError('missing birthInfo');
  const info: BirthInfo = {
    year: Number(src.year),
    month: Number(src.month),
    day: Number(src.day),
    hour: Number(src.hour),
    gender: src.gender === 'female' ? 'female' : src.gender === 'male' ? 'male' : (undefined as never),
  };
  if (!info.gender) throw new RangeError('invalid gender');
  return generateChart(info);
}

function starLine(p: Palace): string {
  if (!p.stars.length) return '(không có sao)';
  return p.stars
    .map((s) => {
      let out = starName(s.name);
      if (s.brightnessRaw) out += ` [${brightnessName(s.brightnessRaw)}]`;
      if (s.siHua) out += ` (hóa ${sihuaName(s.siHua)} gốc)`;
      return out;
    })
    .join(', ');
}

function sihuaText(stem: number): string {
  const h = getSiHuaByStem(stem);
  return `${starName(h['禄'])} hóa Lộc, ${starName(h['权'])} hóa Quyền, ${starName(h['科'])} hóa Khoa, ${starName(h['忌'])} hóa Kỵ`;
}

/** Tóm tắt lá số bằng văn bản (thuật ngữ Hán-Việt, kèm chữ Hán ở chỗ quan trọng) để đưa vào prompt. */
export function describeChart(chart: ZiweiChart, label = 'Lá số'): string {
  const bi = chart.birthInfo;
  const li = chart.lunarInfo;
  const byBranch = new Map(chart.palaces.map((p) => [p.branch, p]));
  const lines: string[] = [];
  const now = new Date();
  const year = now.getFullYear();

  lines.push(`## ${label}`);
  lines.push(`- Giới tính: ${bi.gender === 'female' ? 'Nữ' : 'Nam'} (${term(chart.yinYangGender)})`);
  lines.push(`- Dương lịch: ${bi.day}/${bi.month}/${bi.year}, giờ ${BRANCHES_VI[bi.hour]} (đã quy theo giờ Mặt Trời thật nếu người dùng nhập nơi sinh)`);
  lines.push(`- Âm lịch: ngày ${li.lunarDay} tháng ${Math.abs(li.lunarMonth)}${li.isLeapMonth ? ' (nhuận)' : ''} năm ${STEMS_VI[li.yearStem]} ${BRANCHES_VI[li.yearBranch]}`);
  if (li.fourPillars) lines.push(`- Tứ trụ: ${li.fourPillars.map((g) => term(g)).join(' · ')}`);
  lines.push(`- Cục: ${term(chart.wuxingJuName)}; Mệnh chủ: ${starName(chart.mingZhu ?? '')}; Thân chủ: ${starName(chart.shenZhu ?? '')}`);
  lines.push(`- Mệnh tại ${BRANCHES_VI[chart.mingGongBranch]}, Thân cư ${BRANCHES_VI[chart.shenGongBranch]} (cung ${palaceName(byBranch.get(chart.shenGongBranch)?.name ?? '')})`);
  lines.push(`- Tứ hóa năm sinh (can ${STEMS_VI[li.yearStem]}): ${sihuaText(li.yearStem)}`);
  lines.push(`- Tuổi âm hiện tại: ${chart.currentAge} (năm ${year})`);

  lines.push('', '### 12 cung (can chi · tên cung · đại hạn · sao)');
  for (const p of [...chart.palaces].sort((a, b) => a.branch - b.branch)) {
    const tags = [p.isMingGong ? 'MỆNH' : '', p.isShenGong ? 'THÂN' : '', p.isCurrentDaXian ? 'ĐẠI HẠN HIỆN TẠI' : ''].filter(Boolean).join(', ');
    const age = p.daXianAge ? `${p.daXianAge[0]}–${p.daXianAge[1]}` : '';
    const borrowed = p.isEmpty && p.borrowedStars?.length ? ` — vô chính diệu, mượn ${p.borrowedStars.map(starName).join(', ')}` : '';
    lines.push(`- ${ganzhi(p.stem, p.branch)} · ${palaceName(p.name)}${tags ? ` [${tags}]` : ''} · ${age}: ${starLine(p)}${borrowed}`);
  }

  lines.push('', '### Đại hạn (tứ hóa theo can cung)');
  for (const d of chart.daXians) {
    const p = byBranch.get(d.palaceBranch);
    if (!p) continue;
    const cur = chart.currentAge >= d.startAge && chart.currentAge <= d.endAge ? ' ← HIỆN TẠI' : '';
    lines.push(`- ${d.startAge}–${d.endAge}: cung ${palaceName(d.palaceName)} (${ganzhi(p.stem, p.branch)}) — ${sihuaText(p.stem)}${cur}`);
  }

  lines.push('', '### Lưu niên sắp tới (năm âm lịch bắt đầu từ Tết)');
  for (let y = year; y <= year + 5; y++) {
    const ln = getLiuNianSiHua(y);
    const branch = (((y - 4) % 12) + 12) % 12;
    const p = byBranch.get(branch);
    const age = y - bi.year + 1;
    lines.push(`- ${y} (${STEMS_VI[ln.stemIndex]} ${BRANCHES_VI[branch]}, ${age} tuổi âm): mệnh năm rơi vào cung ${palaceName(p?.name ?? '')} gốc; ${sihuaText(ln.stemIndex)}`);
  }

  try {
    const patterns = detectPatterns(chart);
    if (patterns.length) {
      lines.push('', '### Cách cục engine phát hiện (tên gốc Hán văn)');
      for (const pt of patterns.slice(0, 15)) lines.push(`- ${pt.name} (${tx(pt.name)})`);
    }
  } catch {
    /* bỏ qua nếu kho cách cục lỗi */
  }
  return lines.join('\n');
}

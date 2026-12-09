'use client';
import { motion } from 'framer-motion';
import type { ZiweiChart } from '@/lib/ziwei/types';
import { BRANCHES_VI, term, tx, starName, palaceName, sihuaName, ganzhi, lunarDateVi } from '@/lib/i18n/vi';
import { detectPatterns, getMingGongSummary } from '@/lib/ziwei/patterns';

interface ChartSummaryProps {
  chart: ZiweiChart;
}

const PatternLevelStyle = {
  excellent: { dot: 'bg-amber-400', label: 'text-amber-500', badge: 'text-amber-500 bg-amber-500/10 border-amber-500/25' },
  good: { dot: 'bg-sky-400', label: 'text-sky-500', badge: 'text-sky-500 bg-sky-500/10 border-sky-500/25' },
  neutral: { dot: 'bg-slate-400', label: 'text-slate-400', badge: 'text-slate-400 bg-slate-500/10 border-slate-500/20' },
  caution: { dot: 'bg-orange-500', label: 'text-orange-500', badge: 'text-orange-500 bg-orange-500/10 border-orange-500/25' },
};

/** Hiển thị tiếng Việt cho từ khóa tính cách / tính chất sao mà getMingGongSummary trả về (khóa Hán). */
const KEYWORD_VI: Record<string, string> = {
  尊贵: 'Tôn quý', 独立: 'Độc lập', 领导: 'Lãnh đạo', 智慧: 'Trí tuệ', 机变: 'Linh hoạt', 善谋: 'Giỏi mưu tính',
  阳刚: 'Dương cương', 官贵: 'Quan quý', 慷慨: 'Hào phóng', 财富: 'Giàu có', 刚毅: 'Cương nghị', 果断: 'Quyết đoán',
  温和: 'Ôn hòa', 享福: 'Hưởng phúc', 随缘: 'Tùy duyên', 才艺: 'Tài nghệ', 桃花: 'Đào hoa', 多变: 'Hay biến đổi',
  财库: 'Kho tài', 稳重: 'Chín chắn', 保守: 'Thận trọng', 柔美: 'Dịu dàng', 细腻: 'Tinh tế', 欲望: 'Ham muốn',
  多才: 'Đa tài', 善辩: 'Giỏi biện luận', 多思: 'Suy nghĩ sâu', 口才: 'Có tài ăn nói', 辅佐: 'Phò tá', 行政: 'Hành chính',
  稳健: 'Vững vàng', 荫护: 'Che chở', 医药: 'Y dược', 长辈: 'Bề trên', 将星: 'Tướng tinh', 果决: 'Quả quyết',
  孤克: 'Cô khắc', 开创: 'Khai sáng', 变动: 'Biến động', 破旧: 'Phá cũ',
};
const NATURE_VI: Record<string, string> = {
  帝王星: 'Đế tinh', 智慧星: 'Sao trí tuệ', 贵人星: 'Sao quý nhân', 财帛星: 'Sao tài bạch', 福德星: 'Sao phúc đức',
  桃花星: 'Sao đào hoa', 财库星: 'Sao kho tài', 财富星: 'Sao tài phú', 是非星: 'Sao thị phi', 印绶星: 'Sao ấn thụ',
  荫庇星: 'Sao ấm tý', 将帅星: 'Sao tướng soái', 变动星: 'Sao biến động', 空宫: 'Vô chính diệu',
};
/** Tên cung trong engine có hậu tố 宫 (兄弟宫…); bỏ đi để tra bảng Hán-Việt. */
const palaceVi = (zh: string) => palaceName(zh.replace(/宫$/, ''));

export default function ChartSummary({ chart }: ChartSummaryProps) {
  const patterns = detectPatterns(chart);
  const { stars: mingStars, keywords, nature } = getMingGongSummary(chart);
  const currentDx = chart.daXians[chart.currentDaXianIndex];

  const siHuaSummary: { name: string; siHua: string; palaceName: string }[] = [];
  for (const palace of chart.palaces) {
    for (const star of palace.stars) {
      if (star.siHua) {
        siHuaSummary.push({ name: star.name, siHua: star.siHua, palaceName: palace.name });
      }
    }
  }
  const siHuaOrder = ['禄', '权', '科', '忌'];
  siHuaSummary.sort((a, b) => siHuaOrder.indexOf(a.siHua) - siHuaOrder.indexOf(b.siHua));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.3, duration: 0.5 }}
      className="space-y-4"
    >
      {/* ── 命格总览 ── */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.55, ease: [0.25, 0.1, 0.25, 1] }}
      >
      <div className="card-glass rounded-xl p-5">
        <div className="text-[10px] tracking-widest mb-4 flex items-center gap-2" style={{ color: 'var(--t-faint)' }}>
          <span style={{ color: 'var(--t-gold)', opacity: 0.6 }}>✦</span>
          Tổng quan lá số
        </div>

        <div className="flex flex-wrap items-start gap-4">
          <div>
            <div className="text-[9px] mb-1.5" style={{ color: 'var(--t-faint)', opacity: 0.85 }}>Chính tinh cung Mệnh</div>
            <div className="flex flex-wrap items-center gap-x-2">
              {mingStars.length > 0 ? (
                mingStars.map(s => (
                  <span key={s} className="font-bold text-lg" style={{ color: 'var(--t-gold)' }}>{starName(s)}</span>
                ))
              ) : (
                <span className="text-sm" style={{ color: 'var(--t-faint)' }}>Vô chính diệu</span>
              )}
            </div>
            {nature && (
              <div className="text-[10px] mt-1" style={{ color: 'var(--t-gold)', opacity: 0.5 }}>{NATURE_VI[nature] ?? nature}</div>
            )}
          </div>

          {keywords.length > 0 && (
            <div>
              <div className="text-[9px] mb-1.5" style={{ color: 'var(--t-faint)', opacity: 0.85 }}>Đặc điểm tính cách</div>
              <div className="flex flex-wrap gap-1.5">
                {keywords.map(k => (
                  <span key={k} className="text-[10px] px-2 py-0.5 rounded-full"
                    style={{
                      color: 'var(--t-gold)',
                      background: 'rgba(212,168,67,0.08)',
                      border: '1px solid rgba(212,168,67,0.15)',
                    }}>
                    {KEYWORD_VI[k] ?? k}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="ml-auto text-right">
            <div className="text-[9px] mb-1" style={{ color: 'var(--t-faint)', opacity: 0.85 }}>Cục · Đại hạn hiện tại</div>
            <div className="text-[11px]" style={{ color: 'var(--t-text2)' }}>{term(chart.wuxingJuName)}</div>
            {currentDx && (
              <div className="text-[11px] text-purple-500 mt-0.5">
                {currentDx.startAge}–{currentDx.endAge} tuổi · cung {palaceVi(currentDx.palaceName)}
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 pt-3 flex flex-wrap gap-x-4 gap-y-1 text-[10px]"
          style={{ borderTop: '1px solid var(--t-border)', color: 'var(--t-faint)' }}>
          <span>Dương lịch {chart.birthInfo.day}/{chart.birthInfo.month}/{chart.birthInfo.year}</span>
          <span>
            Âm lịch {lunarDateVi(chart.lunarInfo.lunarMonth, chart.lunarInfo.lunarDay, chart.lunarInfo.isLeapMonth)}
            {' '}năm {ganzhi(chart.lunarInfo.yearStem, chart.lunarInfo.yearBranch)}
          </span>
          <span>giờ {BRANCHES_VI[chart.birthInfo.hour]}</span>
          {chart.lunarInfo.fourPillars && (
            <span>Tứ trụ {chart.lunarInfo.fourPillars.map(p => term(p)).join(' · ')}</span>
          )}
          {chart.yinYangGender && <span>{term(chart.yinYangGender)}</span>}
          <span>Cung Mệnh tại {BRANCHES_VI[chart.mingGongBranch]} · Cung Thân tại {BRANCHES_VI[chart.shenGongBranch]}</span>
          {(chart.mingZhu || chart.shenZhu) && (
            <span>
              {chart.mingZhu && <>Mệnh chủ {starName(chart.mingZhu)}</>}
              {chart.mingZhu && chart.shenZhu && ' · '}
              {chart.shenZhu && <>Thân chủ {starName(chart.shenZhu)}</>}
            </span>
          )}
        </div>
      </div>
      </motion.div>

      {/* ── 本命四化 ── */}
      {siHuaSummary.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
        >
        <div className="card-glass rounded-xl p-4">
          <div className="text-[10px] tracking-widest mb-3 flex items-center gap-2" style={{ color: 'var(--t-faint)' }}>
            <span style={{ color: 'var(--t-gold)', opacity: 0.6 }}>◆</span>
            Tứ hóa bản mệnh
          </div>
          <div className="grid grid-cols-2 gap-2">
            {siHuaSummary.map(({ name, siHua, palaceName }) => {
              const colors: Record<string, { text: string; bg: string; border: string }> = {
                '禄': { text: '#4ade80', bg: 'rgba(74,222,128,0.06)', border: 'rgba(74,222,128,0.2)' },
                '权': { text: '#60a5fa', bg: 'rgba(96,165,250,0.06)', border: 'rgba(96,165,250,0.2)' },
                '科': { text: '#facc15', bg: 'rgba(250,204,21,0.06)', border: 'rgba(250,204,21,0.2)' },
                '忌': { text: '#f87171', bg: 'rgba(248,113,113,0.06)', border: 'rgba(248,113,113,0.2)' },
              };
              const c = colors[siHua] || colors['禄'];
              return (
                <div key={name + siHua}
                  className="flex items-center justify-between px-3 py-2 rounded-lg text-[10px]"
                  style={{ background: c.bg, border: `1px solid ${c.border}`, color: c.text }}
                >
                  <span className="font-medium">{starName(name)}</span>
                  <div className="flex items-center gap-1.5 text-right">
                    <span style={{ opacity: 0.6 }} className="text-[9px]">{palaceVi(palaceName)}</span>
                    <span className="font-bold whitespace-nowrap">Hóa {sihuaName(siHua)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        </motion.div>
      )}

      {/* ── 格局识别 ── */}
      {patterns.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.72, duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
        >
        <div className="card-glass rounded-xl p-4">
          <div className="text-[10px] tracking-widest mb-3 flex items-center gap-2" style={{ color: 'var(--t-faint)' }}>
            <span style={{ color: 'var(--t-gold)', opacity: 0.6 }}>◉</span>
            Nhận diện cách cục
            <span className="text-[9px] ml-auto" style={{ color: 'var(--t-faint)', opacity: 0.75 }}>{patterns.length} cách cục</span>
          </div>
          <div className="text-[9px] -mt-2 mb-2 italic" style={{ color: 'var(--t-faint)', opacity: 0.6 }}>
            (Diễn giải và điều kiện trích kinh điển, giữ nguyên Hán văn)
          </div>
          <div className="space-y-2">
            {patterns.map((p, i) => {
              const st = PatternLevelStyle[p.level];
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8 + i * 0.08 }}
                  className="card-inner rounded-lg p-3"
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${st.dot}`} />
                    <span className={`text-[11px] font-medium ${st.label}`} title={p.name}>{tx(p.name)}</span>
                    <div className="flex flex-wrap justify-end gap-1 ml-auto">
                      {p.palaces.slice(0, 2).map(pa => (
                        <span key={pa} className={`text-[8px] px-1.5 py-px rounded-full border whitespace-nowrap ${st.badge}`}>
                          {palaceVi(pa)}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="text-[10px] leading-relaxed pl-3.5" style={{ color: 'var(--t-text2)' }}>
                    {p.description}
                  </p>

                  {p.conditions && (
                    <div className="mt-2 pl-3.5 space-y-0.5">
                      {p.conditions.required.length > 0 && (
                        <div className="text-[9px] leading-relaxed" style={{ color: 'var(--t-text2)', opacity: 0.85 }}>
                          <span className="font-medium" style={{ color: 'var(--t-gold)' }}>Điều kiện</span>
                          <span style={{ opacity: 0.6 }}> · </span>
                          {p.conditions.required.join('、')}
                        </div>
                      )}
                      {p.conditions.bonus && p.conditions.bonus.length > 0 && (
                        <div className="text-[9px] leading-relaxed" style={{ color: 'var(--t-text2)', opacity: 0.85 }}>
                          <span className="font-medium text-emerald-500">Cộng điểm</span>
                          <span style={{ opacity: 0.6 }}> · </span>
                          {p.conditions.bonus.join('、')}
                        </div>
                      )}
                      {p.conditions.breaking && p.conditions.breaking.length > 0 && (
                        <div className="text-[9px] leading-relaxed" style={{ color: 'var(--t-text2)', opacity: 0.85 }}>
                          <span className="font-medium text-orange-500">Phá cách</span>
                          <span style={{ opacity: 0.6 }}> · </span>
                          {p.conditions.breaking.join('、')}
                        </div>
                      )}
                    </div>
                  )}

                  {p.source && (
                    <div className="text-[9px] mt-1.5 pl-3.5" style={{ color: 'var(--t-faint)', opacity: 0.5 }}>
                      Xuất xứ · {p.source}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
        </motion.div>
      )}

      {/* ── 大限运程 ── */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.88, duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
      >
      <div className="card-glass rounded-xl p-4">
        <div className="text-[10px] tracking-widest mb-3 flex items-center gap-2" style={{ color: 'var(--t-faint)' }}>
          <span className="text-purple-500/60">◎</span>
          Các đại hạn
        </div>
        <div className="grid grid-cols-3 gap-2">
          {chart.daXians.slice(0, 9).map((dx, i) => {
            const isCurrent = i === chart.currentDaXianIndex;
            return (
              <div
                key={i}
                className="text-[10px] px-2 py-2 rounded-lg text-center transition-colors"
                style={{
                  border: isCurrent
                    ? '1px solid rgba(147,51,234,0.4)'
                    : '1px solid var(--t-border)',
                  background: isCurrent ? 'rgba(147,51,234,0.08)' : 'transparent',
                  color: isCurrent ? '#a78bfa' : 'var(--t-faint)',
                }}
              >
                <div className="font-mono tabular-nums">{dx.startAge}~{dx.endAge}</div>
                <div className="text-[9px] mt-0.5" style={{ opacity: 0.7 }}>{palaceVi(dx.palaceName)}</div>
              </div>
            );
          })}
        </div>
      </div>
      </motion.div>
    </motion.div>
  );
}

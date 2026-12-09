'use client';
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { ZiweiChart, Palace } from '@/lib/ziwei/types';
import type { TimeView } from './TimeNav';
import { starName, palaceName, sihuaName } from '@/lib/i18n/vi';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  hidden?: boolean; // don't show user bubble for auto/topic messages
}

interface SelectedSiHua {
  starName: string;
  siHua: string;
  view: TimeView;
}

interface InsightPanelProps {
  chart: ZiweiChart;
  selectedPalace?: Palace | null;
  selectedSiHua?: SelectedSiHua | null;
}

const TOPICS = [
  { key: 'overview',     label: 'Mệnh cách' },
  { key: 'love',        label: 'Tình cảm' },
  { key: 'career',      label: 'Sự nghiệp' },
  { key: 'wealth',      label: 'Tài vận' },
  { key: 'health',      label: 'Sức khỏe' },
  { key: 'personality', label: 'Tính cách' },
] as const;

const TOPIC_PROMPTS: Record<string, string> = {
  overview: `Hãy viết phần tổng quan mệnh cách, trình bày theo cấu trúc sau:

**【Định tính mệnh cách】**
Dùng một câu khái quát cách cục cốt lõi của lá số và khí chất của mệnh chủ.

**【Luận giải chính tinh】**
Đặc tính cốt lõi của chính tinh cung Mệnh, dẫn lời hoặc quan điểm của Nghê Hải Hạ.

**【Tam phương tứ chính】**
Phân tích sự liên động giữa ba cung Tài Bạch, Quan Lộc, Thiên Di và cách cục tổng thể.

**【Đại hạn hiện tại】**
Xu hướng vận thế của đại hạn hiện tại và những việc đáng chú ý nhất.

**【Ưu thế và điều cần lưu ý】**
Ưu thế thiên phú của lá số, cùng những rủi ro hoặc bài học cần lưu ý.`,

  love: `Hãy phân tích sâu vận tình cảm, hôn nhân, trình bày theo cấu trúc sau:

**【Cách cục tình cảm】**
Một câu định tính mệnh cách về tình cảm.

**【Phân tích cung Phu Thê】**
Chính tinh, tứ hóa của cung Phu Thê, và luận giải cụ thể theo hệ thống Nghê Hải Hạ.

**【Liên động tam phương】**
Ảnh hưởng của các cung liên quan đến đường tình cảm.

**【Vận tình cảm đại hạn hiện tại】**
Xu hướng tình cảm trong 10 năm hiện tại và các mốc then chốt.

**【Lời khuyên thực tế】**
Lời khuyên tình cảm cụ thể, khả thi.`,

  career: `Hãy phân tích sâu vận sự nghiệp, trình bày theo cấu trúc sau:

**【Cách cục sự nghiệp】**
Một câu định tính mệnh cách sự nghiệp: hợp đi làm hay hợp khởi nghiệp.

**【Phân tích cung Quan Lộc】**
Chính tinh, tứ hóa của cung Quan Lộc, và nhận định của Thầy Nghê về cấu hình này.

**【Liên động cung Tài Bạch】**
Quan hệ giữa tài vận và sự nghiệp, phân tích nguồn tiền.

**【Vận sự nghiệp đại hạn hiện tại】**
Xu hướng sự nghiệp trong 10 năm hiện tại.

**【Lời khuyên thực tế】**
Phương hướng, ngành nghề và chiến lược phù hợp.`,

  wealth: `Hãy phân tích sâu tài vận, trình bày theo cấu trúc sau:

**【Cách cục tài vận】**
Một câu định tính mô thức tài vận: chủ động cầu tài hay tiền đến một cách thụ động.

**【Phân tích cung Tài Bạch】**
Chính tinh, tứ hóa của cung Tài Bạch, nguồn gốc và cách lưu chuyển của tiền bạc.

**【Cung Điền Trạch (kho tài)】**
Phân tích khả năng tích lũy và vận nhà đất, bất động sản.

**【Tài vận đại hạn hiện tại】**
Xu hướng tài vận hiện tại và những điều cần chú ý.

**【Lời khuyên quản lý tài chính】**
Lời khuyên tài chính cụ thể.`,

  health: `Hãy phân tích vận sức khỏe, trình bày theo cấu trúc sau:

**【Chính tinh cung Tật Ách】**
Các sao ở cung Tật Ách và ý nghĩa về sức khỏe.

**【Rủi ro chính】**
Kết hợp lý thuyết Tý Ngọ lưu chú của Nghê Hải Hạ, phân tích các nguy cơ sức khỏe chính và những bộ phận cần quan tâm.

**【Xu hướng sức khỏe theo đại hạn】**
Xu hướng sức khỏe hiện tại và các giai đoạn then chốt.

**【Lời khuyên phòng ngừa】**
Những điều cần chú ý cụ thể và hướng dưỡng sinh.`,

  personality: `Hãy phân tích sâu đặc điểm tính cách, trình bày theo cấu trúc sau:

**【Tính cách theo chính tinh cung Mệnh】**
Đặc điểm tính cách cốt lõi của chính tinh cung Mệnh, dẫn lời Thầy Nghê.

**【Tổng hợp tính cách từ tam phương】**
Ảnh hưởng của ba cung Tài Bạch, Quan Lộc, Thiên Di đến tính cách, phác họa toàn cảnh.

**【Mô thức quan hệ con người】**
Cách tương tác với người khác, phong cách đối nhân xử thế.

**【Ưu thế và bài học cuộc đời】**
Ưu thế thiên phú, cùng những bài học cuộc đời cần đối mặt.`,
};

// Khóa giữ chữ Hán (khớp palace.name của engine); giá trị là mô tả tiếng Việt gửi cho AI.
const PALACE_ROLES: Record<string, string> = {
  '命宫':   'bản thân, tính cách, cách cục bẩm sinh',
  '兄弟宫': 'quan hệ anh chị em, người hợp tác',
  '夫妻宫': 'quan hệ tình cảm, tình trạng hôn nhân',
  '子女宫': 'duyên con cái, quan hệ với cấp dưới',
  '财帛宫': 'nguồn tài vận, cách kiếm thu nhập',
  '疾厄宫': 'sức khỏe thể chất, tai nạn',
  '迁移宫': 'cơ hội khi ra ngoài, cục diện giao tiếp',
  '交友宫': 'vòng bạn bè, quý nhân, tiểu nhân',
  '官禄宫': 'thành tựu sự nghiệp, địa vị xã hội',
  '田宅宫': 'bất động sản, môi trường gia đình',
  '福德宫': 'hưởng thụ tinh thần, phúc phần nội tâm',
  '父母宫': 'quan hệ với cha mẹ, văn thư khế ước',
};

const palaceVi = (zh: string) => palaceName(zh.replace(/宫$/, ''));

class HttpError extends Error {
  status: number;
  constructor(status: number) {
    super(`http-${status}`);
    this.status = status;
  }
}

function errorMessage(e: unknown): string {
  const status = e instanceof HttpError ? e.status : undefined;
  if (status === 404) return 'Không tìm thấy API giải đoán.';
  if (status === 503) return 'AI chưa được cấu hình. Hãy đặt ANTHROPIC_API_KEY trong file .env.local rồi khởi động lại server.';
  return 'Giải đoán thất bại, vui lòng thử lại sau.';
}

/** Render inline **bold** segments. */
function renderInline(text: string) {
  const parts = text.split(/\*\*(.+?)\*\*/);
  return parts.map((part, j) =>
    j % 2 === 0
      ? part
      : <strong key={j} className="font-medium" style={{ color: 'var(--t-text)' }}>{part}</strong>
  );
}

/** Nhận diện dòng tiêu đề mục: **【Tiêu đề】**, **[Tiêu đề]**, ## Tiêu đề, hoặc cả dòng in đậm **Tiêu đề:** */
function matchHeading(line: string): string | null {
  const t = line.trim();
  const m =
    t.match(/^\*\*【(.+?)】\*\*[:：]?$/) ||
    t.match(/^【(.+?)】[:：]?$/) ||
    t.match(/^\*\*\[(.+?)\]\*\*[:：]?$/) ||
    t.match(/^#{1,4}\s+(.+?)\s*#*$/) ||
    t.match(/^\*\*([^*]+?)\*\*[:：]?$/);
  if (!m) return null;
  return m[1].replace(/^\*\*|\*\*$/g, '').replace(/^【|】$/g, '').replace(/[:：]$/, '').trim();
}

/** Render AI markdown (tiếng Việt hoặc tiếng Trung): tiêu đề mục → vàng, **đậm** → strong, gạch đầu dòng → • */
function AiContent({ text, streaming }: { text: string; streaming?: boolean }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-0.5">
      {lines.map((line, i) => {
        const heading = matchHeading(line);
        if (heading) {
          return (
            <div key={i} className="pt-3 pb-0.5 first:pt-0">
              <span className="text-[11px] font-semibold tracking-wide" style={{ color: 'var(--t-gold)' }}>
                {heading}
              </span>
            </div>
          );
        }
        if (line.trim() === '') return <div key={i} className="h-1" />;
        if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) return <div key={i} className="h-px my-2" style={{ background: 'var(--t-border)' }} />;
        const bullet = line.match(/^\s*[-*•·]\s+(.*)$/);
        if (bullet) {
          return (
            <div key={i} className="text-[11px] leading-relaxed flex gap-1.5 pl-1" style={{ color: 'var(--t-text2)' }}>
              <span style={{ color: 'var(--t-gold)', opacity: 0.6 }}>•</span>
              <span className="flex-1">{renderInline(bullet[1])}</span>
            </div>
          );
        }
        return (
          <div key={i} className="text-[11px] leading-relaxed" style={{ color: 'var(--t-text2)' }}>
            {renderInline(line)}
          </div>
        );
      })}
      {streaming && (
        <span
          className="inline-block w-1.5 h-3 ml-0.5 animate-pulse rounded-sm align-middle"
          style={{ background: 'var(--t-gold)', opacity: 0.6 }}
        />
      )}
    </div>
  );
}

export default function InsightPanel({ chart, selectedPalace, selectedSiHua }: InsightPanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTopic, setActiveTopic] = useState<string>('overview');
  const messagesRef = useRef<Message[]>([]); // always-current copy for closures
  const loadingRef = useRef(false);
  const autoLoaded = useRef(false);
  const lastPalaceBranch = useRef<number | undefined>(undefined);
  const lastSiHuaKey = useRef<string | undefined>(undefined);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Keep refs in sync
  useEffect(() => { messagesRef.current = messages; }, [messages]);
  useEffect(() => { loadingRef.current = loading; }, [loading]);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Auto-generate 命格总览 on mount
  useEffect(() => {
    if (autoLoaded.current) return;
    autoLoaded.current = true;
    sendMessage(TOPIC_PROMPTS.overview, true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Inject palace analysis when palace selected
  useEffect(() => {
    if (!selectedPalace || selectedPalace.branch === lastPalaceBranch.current) return;
    lastPalaceBranch.current = selectedPalace.branch;

    const majorStars = selectedPalace.stars.filter(s => s.type === 'major');
    const starDesc = majorStars.length > 0
      ? majorStars.map(s => `${starName(s.name)}${s.siHua ? ' hóa ' + sihuaName(s.siHua) : ''}`).join(', ')
      : 'vô chính diệu (mượn sao cung đối)';
    const role = PALACE_ROLES[selectedPalace.name] ?? '';
    const pv = palaceVi(selectedPalace.name);

    const prompt = `Hãy phân tích trọng tâm 【cung ${pv}】${role ? ` (chủ quản: ${role})` : ''}, chính tinh của cung này là ${starDesc}, trình bày theo cấu trúc sau:

**【Định tính cung】**
Ý nghĩa của cung ${pv} trong lá số, và nhận định tổng thể về cấu hình sao này.

**【Luận giải chính tinh】**
Luận giải chính tinh tại cung này theo hệ thống Nghê Hải Hạ, dẫn các quan điểm cụ thể.

**【Liên động tam phương tứ chính】**
Ảnh hưởng của các cung tam phương tứ chính đến cung này.

**【Lời khuyên thực tế】**
Lời khuyên cụ thể dựa trên cung này.`;

    sendMessage(prompt, true);
  }, [selectedPalace]); // eslint-disable-line react-hooks/exhaustive-deps

  // 注入四化飞化分析
  useEffect(() => {
    if (!selectedSiHua) return;
    const key = `${selectedSiHua.starName}-${selectedSiHua.siHua}-${selectedSiHua.view}`;
    if (key === lastSiHuaKey.current) return;
    lastSiHuaKey.current = key;

    // 找出该星所在宫位
    const palaceOfStar = chart.palaces.find(p =>
      p.stars.some(s => s.name === selectedSiHua.starName)
    );
    const pvLabel = palaceOfStar ? `cung ${palaceVi(palaceOfStar.name)}` : 'cung chưa xác định';
    const viewLabel = selectedSiHua.view === 'daxian' ? 'Đại hạn' : 'Lưu niên';
    const sv = starName(selectedSiHua.starName);
    const hv = sihuaName(selectedSiHua.siHua);

    const prompt = `Hãy phân tích ảnh hưởng phi hóa của 【${viewLabel}: ${sv} hóa ${hv}】, trình bày theo cấu trúc sau:

**【Ý nghĩa cơ bản của Hóa ${hv}】**
Ý nghĩa cốt lõi của Hóa ${hv} trong hệ thống Nghê Hải Hạ, và ý nghĩa đặc biệt của ${sv} hóa ${hv}.

**【Ảnh hưởng tại cung được hóa nhập】**
${sv} hóa ${hv} rơi vào 【${pvLabel}】; lĩnh vực mà cung này chủ quản chịu ảnh hưởng thế nào, Thầy Nghê luận giải ra sao.

**【Đường phi hóa tam phương tứ chính】**
Sau khi Hóa ${hv} nhập ${pvLabel}, ảnh hưởng liên động đến tam phương tứ chính (cung đối và hai cung tam hợp).

**【Ảnh hưởng đến vận thế hiện tại】**
Trong khung thời gian ${viewLabel.toLowerCase()}, Hóa ${hv} này ảnh hưởng cụ thể thế nào đến vận thế gần đây của mệnh chủ.

**【Lời khuyên thực tế】**
Lời khuyên cụ thể, có thể thực hiện được dựa trên tứ hóa này.`;

    sendMessage(prompt, true);
  }, [selectedSiHua]); // eslint-disable-line react-hooks/exhaustive-deps

  const streamResponse = async (apiMessages: { role: 'user' | 'assistant'; content: string }[]) => {
    let started = false;
    let assistantText = '';
    try {
      const res = await fetch('/api/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chart, messages: apiMessages }),
      });
      if (!res.ok) throw new HttpError(res.status);
      if (!res.body) throw new Error('no-body');

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let pendingLine = '';
      let finished = false;

      setMessages(prev => [...prev, { role: 'assistant', content: '' }]);
      started = true;

      // SSE: gom các dòng bị cắt giữa hai chunk (pendingLine) rồi mới parse.
      while (!finished) {
        const { done, value } = await reader.read();
        if (done) break;
        pendingLine += decoder.decode(value, { stream: true });
        const lines = pendingLine.split('\n');
        pendingLine = lines.pop() ?? '';
        for (const rawLine of lines) {
          const line = rawLine.endsWith('\r') ? rawLine.slice(0, -1) : rawLine;
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6);
          if (data === '[DONE]') { finished = true; break; }
          try {
            const delta = JSON.parse(data).delta?.text ?? '';
            if (!delta) continue;
            assistantText += delta;
            setMessages(prev => {
              const updated = [...prev];
              updated[updated.length - 1] = { role: 'assistant', content: assistantText };
              return updated;
            });
          } catch { /* skip */ }
        }
      }
      if (finished) reader.cancel().catch(() => {});
      if (!assistantText) throw new Error('empty');
    } catch (e) {
      const content = errorMessage(e);
      setMessages(prev => {
        // Không để lại bong bóng trả lời rỗng (tránh gửi content rỗng lên API ở lượt sau)
        if (started && !assistantText) {
          const updated = [...prev];
          updated[updated.length - 1] = { role: 'assistant', content };
          return updated;
        }
        return [...prev, { role: 'assistant', content }];
      });
    } finally {
      setLoading(false);
      loadingRef.current = false;
    }
  };

  const sendMessage = (text: string, hidden = false) => {
    if (!text.trim() || loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);

    const userMsg: Message = { role: 'user', content: text, hidden };
    // Capture current messages synchronously via ref (avoids stale closure)
    const apiMessages = [...messagesRef.current, userMsg].map(m => ({
      role: m.role,
      content: m.content,
    }));

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    streamResponse(apiMessages);
  };

  const handleTopicClick = (topicKey: string) => {
    if (loadingRef.current) return;
    setActiveTopic(topicKey);
    sendMessage(TOPIC_PROMPTS[topicKey], true);
  };

  const handleSend = () => {
    sendMessage(input);
  };

  return (
    <div className="flex flex-col h-[min(44rem,80dvh)] min-h-0 min-w-0 rounded-xl overflow-hidden card-glass">

      {/* ── Topic buttons ── */}
      <div className="flex-shrink-0 px-2 pt-2.5 pb-2" style={{ borderBottom: '1px solid var(--t-border)' }}>
        <div className="grid grid-cols-3 gap-1">
          {TOPICS.map(t => {
            const isActive = activeTopic === t.key;
            return (
              <button
                key={t.key}
                onClick={() => handleTopicClick(t.key)}
                disabled={loading}
                className="py-1.5 text-[10px] font-medium rounded-lg transition-all duration-150 disabled:opacity-40"
                style={{
                  background: isActive ? 'rgba(212,168,67,0.12)' : 'transparent',
                  border: `1px solid ${isActive ? 'rgba(212,168,67,0.3)' : 'var(--t-border)'}`,
                  color: isActive ? 'var(--t-gold)' : 'var(--t-faint)',
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Messages ── */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-4 min-h-0">

        {/* Loading state before first message */}
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="text-4xl mb-3" style={{ color: 'var(--t-gold)', opacity: 0.1 }}>✦</div>
            <p className="text-[10px] animate-pulse" style={{ color: 'var(--t-faint)' }}>Đang tạo phần luận giải mệnh cách…</p>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((msg, i) => {
            if (msg.role === 'user' && msg.hidden) return null;

            if (msg.role === 'user') {
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-end"
                >
                  <div
                    className="max-w-[85%] rounded-xl px-3 py-2 text-[11px]"
                    style={{
                      background: 'rgba(212,168,67,0.08)',
                      border: '1px solid rgba(212,168,67,0.18)',
                      color: 'var(--t-gold)',
                    }}
                  >
                    {msg.content}
                  </div>
                </motion.div>
              );
            }

            // Assistant message
            const isLastMsg = i === messages.length - 1;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div
                  className="text-[9px] tracking-widest mb-2 flex items-center gap-1.5"
                  style={{ color: 'var(--t-faint)' }}
                >
                  <span style={{ color: 'var(--t-gold)', opacity: 0.4 }}>✦</span>
                  Luận giải mệnh lý
                </div>
                <AiContent text={msg.content} streaming={loading && isLastMsg} />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* ── Input ── */}
      <div className="flex-shrink-0 px-3 pb-3 pt-2" style={{ borderTop: '1px solid var(--t-border)' }}>
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
            placeholder="Hỏi tiếp, ví dụ: Năm nay có nên đổi việc không?"
            aria-label="Câu hỏi tiếp theo"
            disabled={loading}
            className="flex-1 rounded-lg px-3 py-2 text-[11px] focus:outline-none transition-colors"
            style={{
              background: 'var(--t-card)',
              border: '1px solid var(--t-border)',
              color: 'var(--t-text)',
            }}
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="px-3 py-2 rounded-lg text-[11px] font-medium transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            style={{
              background: 'rgba(212,168,67,0.15)',
              border: '1px solid rgba(212,168,67,0.25)',
              color: 'var(--t-gold)',
            }}
          >
            {loading ? '…' : 'Hỏi tiếp'}
          </button>
        </div>
      </div>

    </div>
  );
}

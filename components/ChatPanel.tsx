'use client';
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { ZiweiChart } from '@/lib/ziwei/types';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatPanelProps {
  chart: ZiweiChart;
}

const PRESET_QUESTIONS = [
  'Mệnh cách tổng thể của tôi thế nào? Tính cách có đặc điểm gì?',
  'Vận tình cảm, hôn nhân của tôi ra sao?',
  'Sự nghiệp và tài vận của tôi thế nào? Hợp hướng nào?',
  'Vận thế đại hạn hiện tại của tôi ra sao?',
  'Sức khỏe của tôi cần chú ý điều gì?',
  'Vận lưu niên năm nay thế nào?',
];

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

/** Hiển thị **đậm** trong câu trả lời markdown của AI (giữ nguyên xuống dòng). */
function renderBold(text: string) {
  return text.split(/\*\*(.+?)\*\*/).map((part, j) =>
    j % 2 === 0 ? part : <strong key={j} className="font-semibold">{part}</strong>
  );
}

export default function ChatPanel({ chart }: ChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    const userMsg: Message = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    let started = false;
    let assistantText = '';
    try {
      const res = await fetch('/api/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chart, messages: [...messages, userMsg] }),
      });

      if (!res.ok) throw new HttpError(res.status);
      if (!res.body) throw new Error('no-body');

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let pendingLine = '';
      let finished = false;

      setMessages(prev => [...prev, { role: 'assistant', content: '' }]);
      started = true;

      // SSE: một dòng "data: ..." có thể bị cắt giữa hai chunk → giữ phần dở dang trong pendingLine.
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
            const parsed = JSON.parse(data);
            const delta = parsed.delta?.text ?? '';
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
        // Thay bong bóng rỗng bằng thông báo lỗi để không gửi content rỗng lên API ở lượt sau
        if (started && !assistantText) {
          const updated = [...prev];
          updated[updated.length - 1] = { role: 'assistant', content };
          return updated;
        }
        return [...prev, { role: 'assistant', content }];
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full rounded-xl overflow-hidden card-glass">
      {/* 标题 */}
      <div className="px-4 py-3 flex-shrink-0" style={{ borderBottom: '1px solid var(--t-border)' }}>
        <h3 className="text-xs font-medium tracking-widest" style={{ color: 'var(--t-gold)' }}>AI luận giải lá số</h3>
        <p className="text-[10px] mt-0.5" style={{ color: 'var(--t-faint)' }}>Tử Vi Đẩu Số chính tông Nghê Hải Hạ · Giải đoán bằng AI</p>
      </div>

      {/* 消息列表 */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0">
        {messages.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-8">
            <div className="text-4xl mb-3" style={{ color: 'var(--t-gold)', opacity: 0.15 }}>✦</div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--t-faint)' }}>
              Lá số đã được lập, bạn có thể đặt câu hỏi ngay<br />
              hoặc chọn một câu hỏi thường gặp bên dưới để bắt đầu
            </p>
          </motion.div>
        )}

        <AnimatePresence>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className="max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed"
                style={msg.role === 'user' ? {
                  background: 'rgba(212,168,67,0.1)',
                  border: '1px solid rgba(212,168,67,0.2)',
                  color: 'var(--t-gold)',
                } : {
                  background: 'var(--t-card)',
                  border: '1px solid var(--t-border)',
                  color: 'var(--t-text)',
                }}
              >
                {msg.role === 'assistant' && (
                  <div className="text-[10px] mb-1" style={{ color: 'var(--t-faint)' }}>Thầy luận mệnh ·</div>
                )}
                <div className="whitespace-pre-wrap text-xs leading-relaxed">
                  {msg.role === 'assistant' ? renderBold(msg.content) : msg.content}
                  {loading && i === messages.length - 1 && msg.role === 'assistant' && (
                    <span className="inline-block w-1.5 h-3 ml-0.5 animate-pulse" style={{ background: 'var(--t-gold)', opacity: 0.6 }} />
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* 预设问题 */}
      {messages.length === 0 && (
        <div className="px-3 pb-2 flex-shrink-0">
          <div className="grid grid-cols-2 gap-1.5">
            {PRESET_QUESTIONS.map((q, i) => (
              <button
                key={i}
                onClick={() => sendMessage(q)}
                disabled={loading}
                className="text-left text-[10px] rounded-lg px-2.5 py-2 transition-all line-clamp-2"
                style={{
                  color: 'var(--t-text2)',
                  border: '1px solid var(--t-border)',
                  background: 'transparent',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = 'rgba(212,168,67,0.3)';
                  e.currentTarget.style.color = 'var(--t-gold)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'var(--t-border)';
                  e.currentTarget.style.color = 'var(--t-text2)';
                }}
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 输入框 */}
      <div className="px-3 pb-3 pt-2 flex-shrink-0" style={{ borderTop: '1px solid var(--t-border)' }}>
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage(input)}
            placeholder="Nhập câu hỏi, ví dụ: Vận tình cảm của tôi thế nào?"
            aria-label="Câu hỏi"
            disabled={loading}
            className="flex-1 rounded-lg px-3 py-2 text-xs focus:outline-none transition-colors"
            style={{
              background: 'var(--t-card)',
              border: '1px solid var(--t-border)',
              color: 'var(--t-text)',
            }}
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={loading || !input.trim()}
            className="px-3 py-2 rounded-lg text-xs font-medium transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            style={{
              background: 'rgba(212,168,67,0.15)',
              border: '1px solid rgba(212,168,67,0.25)',
              color: 'var(--t-gold)',
            }}
          >
            Hỏi
          </button>
        </div>
      </div>
    </div>
  );
}

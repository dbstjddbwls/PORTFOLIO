// AI 챗봇 데모 화면. 답 고르기는 chatbot.ts, 상태 관리는 useChat이 맡습니다
import site from '../content/site.json';
import { useEffect, useRef, useState } from 'react';
import { answer } from '../chatbot';
import chatbot from '../content/chatbot.json';
import { useChat } from '../headless/useChat';
import { Chip, Container, Heading } from '../ui';

export function ChatLab() {
  const { messages, busy, send } = useChat(answer, chatbot.greeting);
  const [input, setInput] = useState('');
  const log = useRef<HTMLDivElement>(null);
  // 새 글자가 올 때마다 대화창을 맨 아래로
  useEffect(() => void log.current?.scrollTo({ top: log.current.scrollHeight }), [messages]);

  return (
    <Container className="grid items-center gap-8 md:grid-cols-2">
      <Heading kicker={chatbot.kicker} title={chatbot.title}>
        {chatbot.description}
      </Heading>
      <div className="reveal rounded-2xl border border-line bg-panel p-4" style={{ '--d': 0.2 } as React.CSSProperties}>
        <div ref={log} role="log" tabIndex={0} aria-label={site.a11y.chatLog} className="h-[36svh] space-y-3 overflow-auto pr-1">
          {messages.map((m) => (
            <p key={m.id} className={`w-fit max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.role === 'user' ? 'ml-auto bg-lime text-ink' : 'bg-ink'}`}>
              {m.text}
              {!m.done && <span className="ml-0.5 animate-pulse text-lime">▍</span>}
            </p>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {chatbot.suggestions.map((s) => (
            <Chip key={s} disabled={busy} onClick={() => send(s)} className="px-3 py-1.5">{s}</Chip>
          ))}
        </div>
        {/* 직접 입력해서 질문 */}
        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (busy) return;
            send(input);
            setInput('');
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={100}
            placeholder={chatbot.placeholder}
            aria-label={site.a11y.chatInput}
            className="min-w-0 flex-1 rounded-full border border-line bg-ink px-4 py-2 text-sm outline-none focus:border-lime"
          />
          <button type="submit" disabled={busy || !input.trim()} className="rounded-full bg-lime px-5 text-sm font-bold text-ink disabled:opacity-40">
            {chatbot.send}
          </button>
        </form>
      </div>
    </Container>
  );
}

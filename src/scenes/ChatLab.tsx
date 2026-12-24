import { useEffect, useRef, useState } from 'react';
import { answer, SUGGESTIONS } from '../data/answers';
import { useChat } from '../headless/useChat';
import { Chip, Container, Heading } from '../ui';

export function ChatLab() {
  const { messages, busy, send } = useChat(answer, '안녕하세요. 저에 대해 궁금한 점을 물어봐 주세요.');
  const [input, setInput] = useState('');
  const log = useRef<HTMLDivElement>(null);
  useEffect(() => void log.current?.scrollTo({ top: log.current.scrollHeight }), [messages]);

  return (
    <Container className="grid items-center gap-8 md:grid-cols-2">
      <Heading kicker="AI Chatbot" title={<>정해진 데이터<br />안에서만 답합니다.</>}>
        V-Hub에서 만든 "내부 데이터만으로 답하는 챗봇"의 화면 흐름을 옮긴 데모입니다. 이 데모는 외부 AI를 호출하지 않고, 브라우저에서 이력서 데이터를 키워드로 찾아 답합니다.
      </Heading>
      <div className="reveal rounded-2xl border border-line bg-panel p-4" style={{ '--d': 0.2 } as React.CSSProperties}>
        <div ref={log} role="log" tabIndex={0} aria-label="대화 내용" className="h-[36svh] space-y-3 overflow-auto pr-1">
          {messages.map((m) => (
            <p key={m.id} className={`w-fit max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.role === 'user' ? 'ml-auto bg-lime text-ink' : 'bg-ink'}`}>
              {m.text}
              {!m.done && <span className="ml-0.5 animate-pulse text-lime">▍</span>}
            </p>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {SUGGESTIONS.map((s) => (
            <Chip key={s} disabled={busy} onClick={() => send(s)} className="px-3 py-1.5">{s}</Chip>
          ))}
        </div>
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
            placeholder="질문을 입력해 주세요"
            aria-label="질문"
            className="min-w-0 flex-1 rounded-full border border-line bg-ink px-4 py-2 text-sm outline-none focus:border-lime"
          />
          <button type="submit" disabled={busy || !input.trim()} className="rounded-full bg-lime px-5 text-sm font-bold text-ink disabled:opacity-40">
            보내기
          </button>
        </form>
      </div>
    </Container>
  );
}

import { useEffect, useRef, useState } from 'react';

export type Message = { id: number; role: 'user' | 'bot'; text: string; done: boolean };

/** 챗 상태 관리(headless). 답을 만드는 함수는 밖에서 받고, 글자를 흘려 보내는 일만 맡습니다. */
export function useChat(respond: (question: string) => string, greeting: string) {
  const [messages, setMessages] = useState<Message[]>([{ id: 0, role: 'bot', text: greeting, done: true }]);
  const nextId = useRef(1);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  const busy = messages.some((m) => !m.done);

  useEffect(() => () => clearInterval(timer.current), []);

  // 질문을 추가하고, 답을 2글자씩 늘려 타이핑처럼 보여줍니다
  function send(question: string) {
    const q = question.trim();
    if (!q || busy) return;
    const answer = respond(q);
    const userId = nextId.current++;
    const botId = nextId.current++;
    setMessages((m) => [...m, { id: userId, role: 'user', text: q, done: true }, { id: botId, role: 'bot', text: '', done: false }]);

    let length = 0;
    clearInterval(timer.current);
    timer.current = setInterval(() => {
      length += 2;
      const done = length >= answer.length;
      if (done) clearInterval(timer.current);
      setMessages((m) => m.map((x) => (x.id === botId ? { ...x, text: answer.slice(0, length), done } : x)));
    }, 18);
  }

  return { messages, busy, send };
}

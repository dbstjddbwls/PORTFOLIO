import chatbot from './content/chatbot.json';
import site from './content/site.json';
import { fill } from './ui/text';

// 외부 AI 호출 없이 chatbot.json 안에서만 답을 고릅니다. 키워드가 가장 많이 겹치는 답을 씁니다.
export function answer(question: string) {
  // 띄어쓰기와 대소문자를 무시하고, 겹친 키워드 글자 수를 점수로 셉니다
  const q = question.toLowerCase().replace(/\s+/g, '');
  let best = { score: 0, answer: chatbot.fallback };
  for (const entry of chatbot.answers) {
    const score = entry.keywords.reduce((n, k) => n + (q.includes(k.toLowerCase().replace(/\s+/g, '')) ? k.length : 0), 0);
    if (score > best.score) best = { score, answer: entry.answer };
  }
  return fill(best.answer, site.profile);
}

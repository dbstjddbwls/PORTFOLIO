// 소개 장면: 제목과 업무 방식 카드 3장
import about from '../content/about.json';
import { Container, Heading } from '../ui';

export function About() {
  return (
    <Container>
      <Heading kicker={about.kicker} title={about.title}>
        {about.description}
      </Heading>
      <ol className="grid gap-3 md:grid-cols-3">
        {about.principles.map((p, i) => (
          <li key={p.title} className="reveal rounded-2xl border border-line bg-panel p-6" style={{ '--d': 0.15 + i * 0.12 } as React.CSSProperties}>
            <p className="text-xs font-bold text-lime">0{i + 1}</p>
            <h3 className="mt-3 text-lg font-bold">{p.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-mute">{p.body}</p>
          </li>
        ))}
      </ol>
    </Container>
  );
}

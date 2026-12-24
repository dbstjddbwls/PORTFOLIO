// 소개 장면: 업무 방식 카드 3장 + 스크롤에 따라 흐르는 기술 목록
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
      {/* 목록을 두 번 이어 붙이고, 스크롤 진행도 --p만큼 왼쪽으로 밉니다 */}
      <div className="reveal mt-8 overflow-hidden" style={{ '--d': 0.5 } as React.CSSProperties}>
        <ul className="flex w-max gap-2" style={{ transform: 'translate3d(calc(var(--p, 0) * -20%), 0, 0)' }}>
          {[...about.skills, ...about.skills].map((s, i) => (
            <li key={i} aria-hidden={i >= about.skills.length} className="rounded-full border border-line px-4 py-2 text-xs font-bold whitespace-nowrap">
              {s}
            </li>
          ))}
        </ul>
      </div>
    </Container>
  );
}

import { PRINCIPLES, PROFILE, SKILLS } from '../data/profile';
import { Container, Heading } from '../ui';

export function About() {
  return (
    <Container>
      <Heading kicker="About" title={<>쓰는 <span className="text-lime">이유</span>부터 확인합니다.</>}>
        {PROFILE.intro}
      </Heading>
      <ol className="grid gap-3 md:grid-cols-3">
        {PRINCIPLES.map((p, i) => (
          <li key={p.title} className="reveal rounded-2xl border border-line bg-panel p-6" style={{ '--d': 0.15 + i * 0.12 } as React.CSSProperties}>
            <p className="text-xs font-bold text-lime">0{i + 1}</p>
            <h3 className="mt-3 text-lg font-bold">{p.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-mute">{p.body}</p>
          </li>
        ))}
      </ol>
      <div className="reveal mt-8 overflow-hidden" style={{ '--d': 0.5 } as React.CSSProperties}>
        <ul className="flex w-max gap-2" style={{ transform: 'translate3d(calc(var(--p, 0) * -20%), 0, 0)' }}>
          {[...SKILLS, ...SKILLS].map((s, i) => (
            <li key={i} aria-hidden={i >= SKILLS.length} className="rounded-full border border-line px-4 py-2 text-xs font-bold whitespace-nowrap">
              {s}
            </li>
          ))}
        </ul>
      </div>
    </Container>
  );
}

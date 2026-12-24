// 경력 장면: 스크롤하면 왼쪽 목록과 오른쪽 상세가 한 항목씩 넘어갑니다
import career from '../content/career.json';
import { useScene, useSceneStep } from '../headless/stage';
import { Container, Heading } from '../ui';

// 회사별로 묶인 JSON을 항목 하나짜리 목록으로 펼칩니다
const CAREERS = career.companies.flatMap(({ company, period, projects }) => projects.map((p) => ({ company, period, ...p })));

export function CareerScene() {
  const scene = useScene();
  const step = useSceneStep(CAREERS.length);
  const current = CAREERS[step]!;
  // 목록을 누르면 해당 항목의 스크롤 위치로 이동
  const go = (i: number) => scene.goTo((i + 0.5) / CAREERS.length);

  return (
    <Container>
      <Heading kicker={career.kicker} title={career.title} />
      <div className="grid gap-6 md:grid-cols-[18rem_1fr]">
        <ol className="flex flex-wrap gap-1.5 md:block md:border-l md:border-line">
          {CAREERS.map((c, i) => (
            <li key={c.title}>
              <button
                type="button"
                onClick={() => go(i)}
                aria-current={i === step ? 'step' : undefined}
                aria-label={c.title}
                className={`text-left transition-colors max-md:size-8 max-md:rounded-full max-md:border max-md:text-xs md:-ml-px md:border-l-2 md:py-1.5 md:pl-4 md:text-sm ${
                  i === step ? 'border-lime font-bold text-lime' : 'border-line text-mute hover:text-fg md:border-transparent'
                }`}
              >
                <span className="md:hidden">{i + 1}</span>
                <span className="max-md:hidden">{c.title}</span>
              </button>
            </li>
          ))}
        </ol>
        {/* key가 바뀌면 새로 그려지며 등장 효과가 다시 실행됩니다 */}
        <article key={step} className="min-h-80 rounded-2xl border border-line bg-panel p-6 md:p-8 starting:translate-y-4 starting:opacity-0 motion-safe:transition-all motion-safe:duration-500">
          <p className="text-xs font-bold text-mute">
            {current.company} · {current.period}
          </p>
          <h3 className="mt-2 text-xl font-extrabold md:text-3xl">{current.title}</h3>
          <p className="mt-4 text-sm leading-relaxed md:text-base">{current.summary}</p>
          <ul className="mt-5 space-y-3 text-sm leading-relaxed text-mute">
            {current.points.map((p) => (
              <li key={p} className="border-l-2 border-lime pl-3">{p}</li>
            ))}
          </ul>
        </article>
      </div>
    </Container>
  );
}

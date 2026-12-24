// 문제 해결 방식: 왼쪽은 일하는 방식 4단계, 오른쪽은 고른 단계의 예시. 스크롤하면 차례로 넘어갑니다
import problem from '../content/problem.json';
import { useScene, useSceneStep } from '../headless/stage';
import { Container, Heading } from '../ui';

export function Problem() {
  const scene = useScene();
  // 스크롤 진행도를 4단계 번호로 바꿉니다
  const step = useSceneStep(problem.steps.length);
  const solved = step >= 2; // "해결" 단계부터 지표 막대가 개선된 값으로 줄어듭니다

  return (
    <Container className="!py-16">
      <Heading kicker={problem.kicker} title={problem.title}>
        {problem.description}
      </Heading>
      <div className="grid gap-4 md:grid-cols-2">
        {/* 일하는 방식 */}
        <ol className="grid gap-2 md:auto-rows-fr">
          {problem.steps.map((p, i) => (
            <li key={p.label}>
              <button
                type="button"
                aria-current={i === step ? 'step' : undefined}
                onClick={() => scene.goTo((i + 0.5) / problem.steps.length)}
                className={`flex h-full w-full flex-col justify-center rounded-2xl border px-4 py-3 text-left transition-all duration-300 ${i === step ? 'border-lime bg-panel' : 'border-line opacity-55'}`}
              >
                <b className="text-xs text-lime">{String(i + 1).padStart(2, '0')} {p.label}</b>
                <span className="mt-1 block text-sm leading-relaxed font-bold md:text-base">{p.principle}</span>
              </button>
            </li>
          ))}
        </ol>
        {/* 그 방식을 적용한 예시 */}
        <div className="rounded-2xl border border-line bg-panel p-5">
          <p className="flex items-center gap-2 text-sm font-bold">
            <span className="rounded-full border border-lime px-3 py-1 text-xs text-lime">{problem.exampleLabel}</span>
            {problem.exampleTitle}
          </p>
          {/* 모든 단계의 글을 겹쳐 두어, 단계가 바뀌어도 높이가 그대로입니다 */}
          <div className="mt-4 grid">
            {problem.steps.map((p, i) => (
              <p key={p.label} className={`col-start-1 row-start-1 text-sm leading-relaxed text-mute ${i === step ? 'motion-safe:transition-opacity motion-safe:duration-500' : 'invisible opacity-0'}`}>
                {p.example}
              </p>
            ))}
          </div>
          <dl className="mt-6 space-y-4 border-t border-line pt-5">
            {problem.metrics.map((m) => (
              <div key={m.name}>
                <dt className="flex justify-between gap-2 text-sm">
                  <span>{m.name}</span>
                  <span className={`font-bold ${solved ? 'text-lime' : 'text-mute'}`}>{solved ? `${m.before} → ${m.after}` : m.before}</span>
                </dt>
                <dd className="mt-2 h-2.5 overflow-hidden rounded-full bg-line">
                  <div className={`h-full origin-left transition-transform duration-700 ${solved ? 'bg-lime' : 'bg-mute'}`} style={{ transform: `scaleX(${solved ? m.ratio : 1})` }} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Container>
  );
}

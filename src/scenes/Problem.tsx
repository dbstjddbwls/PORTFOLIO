// 문제 해결 사례: 스크롤하면 문제 → 원인 → 해결 → 결과가 차례로 강조됩니다
import problem from '../content/problem.json';
import { useScene, useSceneStep } from '../headless/stage';
import { Container, Heading } from '../ui';

export function Problem() {
  const scene = useScene();
  // 스크롤 진행도를 4단계 번호로 바꿉니다
  const step = useSceneStep(problem.steps.length);

  return (
    <Container>
      <Heading kicker={problem.kicker} title={problem.title} />
      <div className="grid gap-8 md:grid-cols-2">
        <ol className="space-y-2">
          {problem.steps.map((p, i) => (
            <li key={p.label}>
              <button
                type="button"
                aria-current={i === step ? 'step' : undefined}
                onClick={() => scene.goTo((i + 0.5) / problem.steps.length)}
                className={`w-full rounded-2xl border p-4 text-left transition-all duration-300 ${i === step ? 'border-lime bg-panel' : 'border-line opacity-55'}`}
              >
                <b className="text-sm text-lime">{p.label}</b>
                <span className="mt-1 block text-sm leading-relaxed">{p.body}</span>
              </button>
            </li>
          ))}
        </ol>
        {/* 지표 막대: "해결" 단계(2)부터 개선된 값으로 줄어듭니다 */}
        <dl className="space-y-6 self-center">
          {problem.metrics.map((m) => {
            const solved = step >= 2;
            return (
              <div key={m.name}>
                <dt className="flex justify-between gap-2 text-sm">
                  <span>{m.name}</span>
                  <span className={`font-bold ${solved ? 'text-lime' : 'text-mute'}`}>{solved ? `${m.before} → ${m.after}` : m.before}</span>
                </dt>
                <dd className="mt-2 h-3 overflow-hidden rounded-full bg-line">
                  <div className={`h-full origin-left transition-transform duration-700 ${solved ? 'bg-lime' : 'bg-mute'}`} style={{ transform: `scaleX(${solved ? m.ratio : 1})` }} />
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </Container>
  );
}

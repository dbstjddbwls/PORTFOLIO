import { PROBLEM } from '../data/profile';
import { useScene, useSceneStep } from '../headless/stage';
import { Container, Heading } from '../ui';

const METRICS = [
  { name: '해외 초기 로딩', before: '3~5초', after: '1초 이내', ratio: 0.22 },
  { name: '월 호스팅 비용', before: '$200', after: '$10', ratio: 0.05 },
  { name: '월 에러 모니터링 비용', before: '$100', after: '$20 이내', ratio: 0.2 },
];

export function Problem() {
  const scene = useScene();
  const step = useSceneStep(PROBLEM.length);

  return (
    <Container>
      <Heading kicker="Problem Solving" title="느려진 원인을 지표로 찾았습니다." />
      <div className="grid gap-8 md:grid-cols-2">
        <ol className="space-y-2">
          {PROBLEM.map((p, i) => (
            <li key={p.label}>
              <button
                type="button"
                aria-current={i === step ? 'step' : undefined}
                onClick={() => scene.goTo((i + 0.5) / PROBLEM.length)}
                className={`w-full rounded-2xl border p-4 text-left transition-all duration-300 ${i === step ? 'border-lime bg-panel' : 'border-line opacity-55'}`}
              >
                <b className="text-sm text-lime">{p.label}</b>
                <span className="mt-1 block text-sm leading-relaxed">{p.body}</span>
              </button>
            </li>
          ))}
        </ol>
        <dl className="space-y-6 self-center">
          {METRICS.map((m) => {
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

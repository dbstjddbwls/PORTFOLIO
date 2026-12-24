// 첫 화면: 5초마다 3D 형태(구 → 라인 차트 → 네트워크)와 문구가 함께 바뀝니다
import { useEffect, useRef, useState } from 'react';
import { createPointCloud, SHAPE } from '../canvas/pointCloud';
import demos from '../content/demos.json';
import hero from '../content/hero.json';
import site from '../content/site.json';
import { useCanvasLoop } from '../headless/useCanvasLoop';
import { useReducedMotion, useSceneVisible, useStage } from '../headless/stage';
import { Container } from '../ui';
import { fill, Rich } from '../ui/text';

// 차례로 보여줄 형태. hero.json의 steps와 순서가 같아야 합니다
const SHAPES = [SHAPE.sphere, SHAPE.chart, SHAPE.network];
const TAU = Math.PI * 2;
const INTERVAL = 5000; // 다음 문구·형태로 넘어가는 간격(ms)
const MORPH = 1200; // 형태가 변하는 시간(ms)

export function Hero() {
  const stage = useStage();
  const visible = useSceneVisible();
  const reduced = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const cloud = useRef<ReturnType<typeof createPointCloud>>(null);
  const morph = useRef({ from: 0, to: 0, mix: 1 }); // 매 프레임 읽으므로 ref (리렌더 없음)
  const spin = useRef(0); // 구가 돌아간 각도
  const pointer = useRef({ x: 0, y: 0, sx: 0, sy: 0 }); // x·y는 목표, sx·sy는 부드럽게 따라가는 값
  const [step, setStep] = useState(0); // 지금 보여줄 문구 번호

  // 첫 화면이 보이는 동안 5초마다 다음 순서로 넘어갑니다. 마지막 다음은 처음
  useEffect(() => {
    if (!visible || reduced) return;
    const timer = setTimeout(() => setStep((v) => (v + 1) % SHAPES.length), INTERVAL);
    return () => clearTimeout(timer);
  }, [step, visible, reduced]);

  // 순서가 바뀌면 지금 형태에서 새 형태로 변형을 시작합니다
  useEffect(() => {
    const { to } = morph.current;
    if (to !== step) morph.current = { from: to, to: step, mix: 0 };
  }, [step]);

  // 점구름 만들기 / 화면을 벗어나면 정리
  useEffect(() => {
    cloud.current = createPointCloud(canvas.current!, 14000, SHAPES);
    return () => cloud.current?.dispose();
  }, []);

  // 매 프레임 그리기 (첫 화면이 보일 때만)
  useCanvasLoop(canvas, visible && !reduced, (time, dt) => {
    const p = pointer.current;
    p.sx += (p.x - p.sx) * 0.05;
    p.sy += (p.y - p.sy) * 0.05;
    const m = morph.current;
    m.mix = Math.min(1, m.mix + dt / MORPH);

    // 구일 때는 계속 돌고, 차트·네트워크에서는 정면을 보며 좌우로만 흔들립니다(모양이 잘 읽히게)
    const k = (m.from ? 1 - m.mix : 0) + (m.to ? m.mix : 0); // 구에서 멀어진 정도 (0번이 구)
    spin.current += (dt / 5000) * (1 - k);
    const front = Math.round(spin.current / TAU) * TAU;
    spin.current += (front - spin.current) * Math.min(1, (k * dt) / 300);
    const sway = (Math.sin(time / 2600) * 0.35 - 0.2) * k;

    const wide = canvas.current!.clientWidth > 900; // 넓으면 오른쪽, 좁으면 위쪽에 배치
    const phone = canvas.current!.clientWidth < 600; // 아래 여백(pb-30)만큼 글이 올라오므로 3D를 작게, 더 위에 둡니다
    cloud.current?.draw({
      from: m.from, to: m.to, mix: m.mix, time: time / 1000,
      rotX: 0.4 - 0.1 * k + p.sy * 0.4, rotY: spin.current + sway + p.sx * 0.6,
      scale: phone ? 0.65 : !wide ? 0.8 : canvas.current!.clientWidth < 1200 ? 0.47 : 0.54, size: 2.2, alpha: wide ? 0.9 : 0.7,
      shiftX: wide ? 0.54 : 0, shiftY: wide ? 0 : phone ? 0.56 : 0.5,
    });
  });

  return (
    <div
      className="absolute inset-0"
      // 마우스 위치(-0.5~0.5)에 따라 3D가 살짝 기울어집니다
      onPointerMove={(e) => {
        pointer.current.x = e.clientX / window.innerWidth - 0.5;
        pointer.current.y = e.clientY / window.innerHeight - 0.5;
      }}
    >
      <canvas ref={canvas} aria-label={fill(site.a11y.heroCanvas, { shape: demos.three.shapes[0]! })} role="img" className="absolute inset-0 size-full" />
      <Container className="relative flex h-full flex-col justify-end max-[600px]:pb-30 min-[901px]:justify-center">
        <p className="mb-5 flex w-fit items-center gap-2 rounded-full border border-line bg-ink/70 px-4 py-2 text-xs font-bold">
          {/* 점(앞)과 파장(뒤). isolate로 파장이 배지 배경 뒤로 숨지 않게 합니다 */}
          <span className="relative isolate size-2">
            <span className="absolute inset-0 -z-10 animate-[wave_2s_ease-out_infinite] rounded-full bg-lime" />
            <span className="block size-full rounded-full bg-lime" />
          </span>
          {hero.badge}
        </p>
        <h1 className="text-[8vw] leading-[1.2] font-extrabold sm:text-5xl lg:text-[3.25rem] xl:text-[4.25rem]">
          {/* key가 바뀌면 새로 그려지며 아래에서 떠오릅니다 */}
          <span key={step} className="block starting:translate-y-4 starting:opacity-0 motion-safe:transition-all motion-safe:duration-500">
            <Rich text={hero.steps[step]!.title} />
          </span>
        </h1>
        <p key={step} className="mt-6 max-w-xl text-sm leading-relaxed text-mute starting:translate-y-4 starting:opacity-0 motion-safe:transition-all motion-safe:duration-500 md:text-base">
          <Rich text={hero.steps[step]!.description} />
        </p>
        <button
          type="button"
          onClick={() => stage.goTo('about')}
          className="mt-10 w-fit text-xs font-bold tracking-[0.3em] text-lime"
        >
          {hero.scroll}
        </button>
      </Container>
    </div>
  );
}

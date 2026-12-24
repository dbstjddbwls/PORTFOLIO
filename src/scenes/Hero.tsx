import { useEffect, useRef } from 'react';
import { createPointCloud, SHAPES } from '../canvas/pointCloud';
import { PROFILE } from '../data/profile';
import { useCanvasLoop } from '../headless/useCanvasLoop';
import { useReducedMotion, useScene, useSceneVisible, useStage } from '../headless/stage';
import { Container } from '../ui';

export function Hero() {
  const stage = useStage();
  const scene = useScene();
  const visible = useSceneVisible();
  const reduced = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const cloud = useRef<ReturnType<typeof createPointCloud>>(null);
  const progress = useRef(0);
  const pointer = useRef({ x: 0, y: 0, sx: 0, sy: 0 });

  useEffect(() => scene.subscribe((s) => void (progress.current = s.progress)), [scene]);
  useEffect(() => {
    cloud.current = createPointCloud(canvas.current!, 14000);
    return () => cloud.current?.dispose();
  }, []);

  useCanvasLoop(canvas, visible && !reduced, (time) => {
    const p = pointer.current;
    p.sx += (p.x - p.sx) * 0.05;
    p.sy += (p.y - p.sy) * 0.05;
    const phase = progress.current * 2;
    const from = Math.min(1, Math.floor(phase));
    const wide = canvas.current!.clientWidth > 900;
    cloud.current?.draw({
      from, to: from + 1, mix: phase - from, time: time / 1000,
      rotX: 0.4 + p.sy * 0.4, rotY: time / 5000 + p.sx * 0.6,
      scale: wide ? 0.54 : 0.8, size: 2.2, alpha: wide ? 0.9 : 0.22,
      shiftX: wide ? 0.54 : 0.2, shiftY: wide ? 0 : 0.45,
    });
  });

  return (
    <div
      className="absolute inset-0"
      onPointerMove={(e) => {
        pointer.current.x = e.clientX / window.innerWidth - 0.5;
        pointer.current.y = e.clientY / window.innerHeight - 0.5;
      }}
    >
      <canvas ref={canvas} aria-label={`${SHAPES[0]}에서 변형되는 3D 점구름`} role="img" className="absolute inset-0 size-full" />
      <Container className="relative flex h-full flex-col justify-center">
        <p className="mb-5 flex w-fit items-center gap-2 rounded-full border border-line bg-ink/70 px-4 py-2 text-xs font-bold">
          <span className="size-2 animate-pulse rounded-full bg-lime" />
          현재 구직 중입니다
        </p>
        <h1 className="text-5xl leading-[1.1] font-extrabold sm:text-6xl lg:text-7xl xl:text-[5rem]">
          렉 없는 화면을
          <br />
          만드는 <span className="text-lime">{PROFILE.name}</span>입니다.
        </h1>
        <p className="mt-6 max-w-xl text-sm leading-relaxed text-mute md:text-base">
          Canvas와 3D 구현부터 서비스 개발, AI 챗봇까지 다루는 프론트엔드 개발자입니다. 아래로 스크롤하시면 직접 만져 보실 수 있습니다.
        </p>
        <button
          type="button"
          onClick={() => stage.goTo('about')}
          className="mt-10 w-fit text-xs font-bold tracking-[0.3em] text-lime"
        >
          SCROLL ↓
        </button>
      </Container>
    </div>
  );
}

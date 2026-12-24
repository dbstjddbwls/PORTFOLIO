import { useEffect, useRef, useState } from 'react';
import { createPointCloud, SHAPES } from '../canvas/pointCloud';
import { useCanvasLoop } from '../headless/useCanvasLoop';
import { useReducedMotion, useSceneVisible } from '../headless/stage';
import { Chip, Container, Heading } from '../ui';

const COUNT = 60_000;

export function ThreeLab() {
  const visible = useSceneVisible();
  const reduced = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const cloud = useRef<ReturnType<typeof createPointCloud>>(null);
  const view = useRef({ rotX: 0.5, rotY: 0, vx: 0, vy: 0.004, drag: false, x: 0, y: 0, from: 1, to: 1, mix: 1 });
  const [shape, setShape] = useState(1);
  const [supported, setSupported] = useState(true);
  const [, redraw] = useState(0);

  useEffect(() => {
    cloud.current = createPointCloud(canvas.current!, COUNT);
    setSupported(!!cloud.current);
    return () => cloud.current?.dispose();
  }, []);

  const render = (time: number, dt: number) => {
    const v = view.current;
    if (!v.drag) {
      v.rotY += v.vy * (dt / 16.7);
      v.rotX = Math.max(-1.3, Math.min(1.3, v.rotX + v.vx * (dt / 16.7)));
      v.vx *= 0.95;
      v.vy += (0.004 - v.vy) * 0.03; // 관성 후 기본 회전 속도로 돌아옵니다
    }
    v.mix = reduced ? 1 : Math.min(1, v.mix + dt / 1100);
    cloud.current?.draw({ from: v.from, to: v.to, mix: v.mix, time: time / 1000, rotX: v.rotX, rotY: v.rotY, scale: 0.72, size: 1.6, alpha: 0.75 });
  };
  useCanvasLoop(canvas, visible && !reduced, render);
  useEffect(() => {
    if (reduced) render(0, 0);
  });

  const select = (next: number) => {
    const v = view.current;
    v.from = v.to;
    v.to = next;
    v.mix = 0;
    setShape(next);
  };

  return (
    <Container>
      <Heading kicker="WebGL 3D" title="3D를 라이브러리 없이.">
        셰이더를 직접 작성해 점 [{COUNT.toLocaleString()}]개의 변형을 GPU에서 계산합니다. 드래그해서 돌리고 형태를 바꿔 보세요.
      </Heading>
      <div className="reveal relative overflow-hidden rounded-2xl border border-line bg-[#080a07]" style={{ '--d': 0.2 } as React.CSSProperties}>
        <canvas
          ref={canvas}
          role="img"
          aria-label={`3D 점구름: ${SHAPES[shape]}`}
          className="block h-[42svh] w-full cursor-grab touch-pan-y active:cursor-grabbing"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            Object.assign(view.current, { drag: true, x: e.clientX, y: e.clientY, vx: 0, vy: 0 });
          }}
          onPointerMove={(e) => {
            const v = view.current;
            if (!v.drag) return;
            v.vy = (e.clientX - v.x) * 0.006;
            v.vx = (e.clientY - v.y) * 0.006;
            v.rotY += v.vy;
            v.rotX = Math.max(-1.3, Math.min(1.3, v.rotX + v.vx));
            v.x = e.clientX;
            v.y = e.clientY;
            if (reduced) redraw((n) => n + 1);
          }}
          onPointerUp={() => (view.current.drag = false)}
          onPointerCancel={() => (view.current.drag = false)}
        />
        {!supported && <p className="absolute inset-0 grid place-items-center text-sm text-mute">이 브라우저에서는 WebGL을 사용할 수 없습니다.</p>}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {SHAPES.map((name, i) => (
          <Chip key={name} active={i === shape} onClick={() => select(i)}>
            {name}
          </Chip>
        ))}
      </div>
    </Container>
  );
}

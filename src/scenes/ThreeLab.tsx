// WebGL 3D 데모: 드래그로 돌리고 버튼으로 형태를 바꿉니다
import site from '../content/site.json';
import { useEffect, useRef, useState } from 'react';
import { createPointCloud } from '../canvas/pointCloud';
import demos from '../content/demos.json';
import { useCanvasLoop } from '../headless/useCanvasLoop';
import { useReducedMotion, useSceneVisible } from '../headless/stage';
import { Chip, Container, Heading } from '../ui';
import { fill } from '../ui/text';

const COUNT = 60_000;
const text = demos.three;

export function ThreeLab() {
  const visible = useSceneVisible();
  const reduced = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const cloud = useRef<ReturnType<typeof createPointCloud>>(null);
  // 회전 각도·속도, 드래그 상태, 변형 진행도. 매 프레임 바뀌므로 ref
  const view = useRef({ rotX: 0.5, rotY: 0, vx: 0, vy: 0.004, drag: false, x: 0, y: 0, from: 1, to: 1, mix: 1 });
  const [shape, setShape] = useState(1);
  const [supported, setSupported] = useState(true);
  const [, redraw] = useState(0);

  useEffect(() => {
    cloud.current = createPointCloud(canvas.current!, COUNT);
    setSupported(!!cloud.current);
    return () => cloud.current?.dispose();
  }, []);

  // 한 프레임 그리기: 드래그 중이 아니면 관성과 자동 회전 적용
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
  // "동작 줄이기" 설정이면 반복하지 않고 필요할 때 한 장만 그립니다
  useCanvasLoop(canvas, visible && !reduced, render);
  useEffect(() => {
    if (reduced) render(0, 0);
  });

  // 지금 형태에서 고른 형태로 변형 시작
  const select = (next: number) => {
    const v = view.current;
    v.from = v.to;
    v.to = next;
    v.mix = 0;
    setShape(next);
  };

  return (
    <Container>
      <Heading kicker={text.kicker} title={text.title}>
        {fill(text.description, { count: COUNT.toLocaleString() })}
      </Heading>
      <div className="reveal relative overflow-hidden rounded-2xl border border-line bg-[#080a07]" style={{ '--d': 0.2 } as React.CSSProperties}>
        <canvas
          ref={canvas}
          role="img"
          aria-label={fill(site.a11y.threeCanvas, { shape: text.shapes[shape]! })}
          className="block h-[42svh] w-full cursor-grab touch-pan-y active:cursor-grabbing"
          // 드래그 시작 → 이동한 만큼 회전 → 놓으면 관성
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
        {!supported && <p className="absolute inset-0 grid place-items-center text-sm text-mute">{text.unsupported}</p>}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {text.shapes.map((name, i) => (
          <Chip key={name} active={i === shape} onClick={() => select(i)}>
            {name}
          </Chip>
        ))}
      </div>
    </Container>
  );
}

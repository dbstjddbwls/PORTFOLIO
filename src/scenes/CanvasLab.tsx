import { useMemo, useRef, useState } from 'react';
import { useCanvasLoop } from '../headless/useCanvasLoop';
import { useReducedMotion, useSceneVisible } from '../headless/stage';
import { Chip, Container, Heading } from '../ui';

const COUNTS = [1_000, 5_000, 20_000];

export function CanvasLab() {
  const [count, setCount] = useState(COUNTS[1]!);
  const visible = useSceneVisible();
  const reduced = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const readout = useRef<HTMLOutputElement>(null);
  const pointer = useRef({ x: -1e4, y: -1e4 });
  const stats = useRef({ frames: 0, work: 0, since: 0 });

  // x, y, vx, vy를 한 배열에 담아 프레임마다 객체를 만들지 않습니다
  const data = useMemo(() => {
    const d = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) d.set([Math.random(), Math.random(), 0, 0], i * 4);
    return d;
  }, [count]);

  useCanvasLoop(canvas, visible && !reduced, (time, dt) => {
    const el = canvas.current!;
    const ctx = el.getContext('2d', { alpha: false })!;
    const started = performance.now();
    const { width: w, height: h } = el;
    const scale = w / Math.max(1, el.clientWidth);
    const px = pointer.current.x * scale;
    const py = pointer.current.y * scale;
    const radius = 110 * scale;
    const step = dt / 16.7;

    ctx.fillStyle = '#080a07';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#a3ff47';
    const dot = Math.max(1, 1.6 * scale);
    for (let i = 0; i < data.length; i += 4) {
      const hx = data[i]! * w;
      const hy = data[i + 1]! * h;
      let ox = data[i + 2]!;
      let oy = data[i + 3]!;
      const x = hx + ox;
      const y = hy + oy + Math.sin(time / 700 + data[i]! * 12) * 8 * scale;
      const dx = x - px;
      const dy = y - py;
      const dist = Math.hypot(dx, dy);
      if (dist < radius && dist > 0) {
        const force = (1 - dist / radius) * 9 * scale * step;
        ox += (dx / dist) * force;
        oy += (dy / dist) * force;
      }
      const damp = 1 - 0.06 * step;
      data[i + 2] = ox * damp;
      data[i + 3] = oy * damp;
      ctx.fillRect(x, y, dot, dot);
    }

    const s = stats.current;
    s.frames++;
    s.work += performance.now() - started;
    if (time - s.since > 500) {
      if (s.since && readout.current) {
        readout.current.textContent = `${Math.round((s.frames * 1000) / (time - s.since))} FPS · 프레임당 ${(s.work / s.frames).toFixed(1)}ms`;
      }
      stats.current = { frames: 0, work: 0, since: time };
    }
  });

  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    pointer.current = { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  return (
    <Container>
      <Heading kicker="Canvas 2D" title="많이 그려도 부드럽게.">
        마우스나 손가락으로 입자를 밀어 보세요. TypedArray와 단일 draw 상태를 사용하고, 화면 밖에서는 루프를 멈춥니다. 수치는 지금 이 기기에서 측정한 값입니다.
      </Heading>
      <div className="reveal relative overflow-hidden rounded-2xl border border-line" style={{ '--d': 0.2 } as React.CSSProperties}>
        <canvas
          ref={canvas}
          role="img"
          aria-label="포인터에 반응하는 입자 캔버스"
          className="block h-[42svh] w-full touch-pan-y"
          onPointerMove={move}
          onPointerDown={move}
          onPointerLeave={() => (pointer.current = { x: -1e4, y: -1e4 })}
        />
        <output ref={readout} className="absolute top-3 right-3 rounded-full bg-ink/80 px-3 py-1.5 font-mono text-xs text-lime">
          측정 중
        </output>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="mr-2 text-xs text-mute">입자 수</span>
        {COUNTS.map((n) => (
          <Chip key={n} active={n === count} onClick={() => setCount(n)}>
            [{n.toLocaleString()}]개
          </Chip>
        ))}
      </div>
    </Container>
  );
}

// Canvas 2D 데모: 마우스를 피해 움직이는 입자와 FPS 표시
import site from '../content/site.json';
import { useMemo, useRef, useState } from 'react';
import demos from '../content/demos.json';
import { useCanvasLoop } from '../headless/useCanvasLoop';
import { useReducedMotion, useSceneVisible } from '../headless/stage';
import { Chip, Container, Heading } from '../ui';
import { fill } from '../ui/text';

const COUNTS = [1_000, 5_000, 20_000];
const text = demos.canvas;

// 입자 수를 바꾸면 data가 새로 만들어집니다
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

  // 매 프레임: 배경 지우기 → 입자 위치 계산 → 점 찍기 (장면이 보일 때만)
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
    // (hx, hy)는 원래 자리, (ox, oy)는 밀려난 거리
    for (let i = 0; i < data.length; i += 4) {
      const hx = data[i]! * w;
      const hy = data[i + 1]! * h;
      let ox = data[i + 2]!;
      let oy = data[i + 3]!;
      const x = hx + ox;
      const y = hy + oy + Math.sin(time / 700 + data[i]! * 12) * 8 * scale;
      // 포인터 반경 안이면 바깥으로 밀어냅니다
      const dx = x - px;
      const dy = y - py;
      const dist = Math.hypot(dx, dy);
      if (dist < radius && dist > 0) {
        const force = (1 - dist / radius) * 9 * scale * step;
        ox += (dx / dist) * force;
        oy += (dy / dist) * force;
      }
      // 밀려난 거리를 조금씩 줄여 제자리로
      const damp = 1 - 0.06 * step;
      data[i + 2] = ox * damp;
      data[i + 3] = oy * damp;
      ctx.fillRect(x, y, dot, dot);
    }

    // 0.5초마다 FPS 표시. state가 아니라 DOM을 직접 바꿔 리렌더를 피합니다
    const s = stats.current;
    s.frames++;
    s.work += performance.now() - started;
    if (time - s.since > 500) {
      if (s.since && readout.current) {
        readout.current.textContent = fill(text.readout, {
          fps: Math.round((s.frames * 1000) / (time - s.since)),
          ms: (s.work / s.frames).toFixed(1),
        });
      }
      stats.current = { frames: 0, work: 0, since: time };
    }
  });

  // 포인터 위치를 캔버스 안 좌표로 변환
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    pointer.current = { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  return (
    <Container>
      <Heading kicker={text.kicker} title={text.title}>
        {text.description}
      </Heading>
      <div className="reveal relative overflow-hidden rounded-2xl border border-line" style={{ '--d': 0.2 } as React.CSSProperties}>
        <canvas
          ref={canvas}
          role="img"
          aria-label={site.a11y.particleCanvas}
          className="block h-[42svh] w-full touch-pan-y"
          onPointerMove={move}
          onPointerDown={move}
          onPointerLeave={() => (pointer.current = { x: -1e4, y: -1e4 })}
        />
        <output ref={readout} className="absolute top-3 right-3 rounded-full bg-ink/80 px-3 py-1.5 font-mono text-xs text-lime">
          {text.measuring}
        </output>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="mr-2 text-xs text-mute">{text.countLabel}</span>
        {COUNTS.map((n) => (
          <Chip key={n} active={n === count} onClick={() => setCount(n)}>
            [{n.toLocaleString()}]{text.countUnit}
          </Chip>
        ))}
      </div>
    </Container>
  );
}

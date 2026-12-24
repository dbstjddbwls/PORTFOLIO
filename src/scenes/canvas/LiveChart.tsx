// 실시간 차트: 0.5초마다 값이 들어오고, 포인터를 올리면 그 시점의 값을 보여줍니다
import { useEffect, useRef, useState } from 'react';
import demos from '../../content/demos.json';
import { useCanvasLoop } from '../../headless/useCanvasLoop';
import { useReducedMotion, useSceneVisible } from '../../headless/stage';
import { Chip } from '../../ui';
import { fill } from '../../ui/text';
import { canvasClass, COLORS, DemoFrame, drawOn, font, pointOf } from './shared';

const text = demos.canvas.chart;
const SIZE = 80; // 화면에 남기는 점 개수
const LIMIT = 200; // 이 값(ms)을 넘으면 노란색
const MAX = 400;
const LEFT = 40; // 세로축 글자 자리

// 이전 값에서 조금 움직이고, 가끔 크게 튑니다
const nextValue = (prev: number) => {
  const spike = Math.random() < 0.05 ? 120 : 0;
  return Math.min(MAX - 20, Math.max(40, prev + (Math.random() - 0.5) * 50 + (130 - prev) * 0.15 + spike));
};

const seed = () => {
  const list = [130];
  while (list.length < SIZE) list.push(nextValue(list.at(-1)!));
  return list;
};

export function LiveChart({ active }: { active: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [data] = useState(seed);
  const [paused, setPaused] = useState(false);
  const last = useRef(0);
  const hover = useRef<number | null>(null);
  const visible = useSceneVisible();
  const reduced = useReducedMotion();

  const paint = () =>
    drawOn(canvas.current, (ctx, w, h) => {
      const top = 26;
      const bottom = h - 10;
      const x = (i: number) => LEFT + (i / (SIZE - 1)) * (w - LEFT - 12);
      const y = (v: number) => bottom - (v / MAX) * (bottom - top);

      ctx.font = font(11);
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'right';
      ctx.strokeStyle = COLORS.grid;
      ctx.fillStyle = COLORS.mute;
      ctx.lineWidth = 1;
      for (let v = 0; v <= MAX; v += 100) {
        ctx.beginPath();
        ctx.moveTo(LEFT, y(v));
        ctx.lineTo(w - 12, y(v));
        ctx.stroke();
        ctx.fillText(`${v}`, LEFT - 8, y(v));
      }
      // 기준선
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = COLORS.warn;
      ctx.beginPath();
      ctx.moveTo(LEFT, y(LIMIT));
      ctx.lineTo(w - 12, y(LIMIT));
      ctx.stroke();
      ctx.setLineDash([]);
      // 선과 그 아래 채움
      ctx.beginPath();
      data.forEach((v, i) => (i ? ctx.lineTo(x(i), y(v)) : ctx.moveTo(x(i), y(v))));
      ctx.strokeStyle = COLORS.lime;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.lineTo(x(SIZE - 1), bottom);
      ctx.lineTo(x(0), bottom);
      ctx.fillStyle = 'rgba(163,255,71,0.1)';
      ctx.fill();
      ctx.fillStyle = COLORS.warn;
      data.forEach((v, i) => v > LIMIT && ctx.fillRect(x(i) - 2.5, y(v) - 2.5, 5, 5));

      ctx.font = font(12, 700);
      ctx.fillStyle = COLORS.fg;
      ctx.fillText(`[${Math.round(data.at(-1)!)}]ms`, w - 12, 13);

      // 포인터에서 가장 가까운 점의 값
      if (hover.current === null) return;
      const i = Math.min(SIZE - 1, Math.max(0, Math.round(((hover.current - LEFT) / (w - LEFT - 12)) * (SIZE - 1))));
      const v = data[i]!;
      ctx.strokeStyle = COLORS.line;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x(i), top);
      ctx.lineTo(x(i), bottom);
      ctx.stroke();
      ctx.fillStyle = COLORS.fg;
      ctx.beginPath();
      ctx.arc(x(i), y(v), 4, 0, Math.PI * 2);
      ctx.fill();
      const tx = Math.min(w - 62, Math.max(LEFT, x(i) - 30));
      ctx.fillRect(tx, Math.max(2, y(v) - 32), 60, 22);
      ctx.fillStyle = COLORS.bg;
      ctx.textAlign = 'center';
      ctx.fillText(`[${Math.round(v)}]ms`, tx + 30, Math.max(2, y(v) - 32) + 11);
    });

  // 보이는 동안에만 반복. 크기만 바뀐 경우(dt 0)에는 값을 넣지 않습니다
  useCanvasLoop(canvas, active && visible && !paused && !reduced, (time, dt) => {
    if (dt && time - last.current > 500) {
      last.current = time;
      data.push(nextValue(data.at(-1)!));
      data.shift();
    }
    paint();
  });
  useEffect(paint);

  return (
    <DemoFrame
      status={fill(text.status, { limit: LIMIT })}
      toolbar={<Chip active={paused} onClick={() => setPaused((v) => !v)}>{paused ? text.play : text.pause}</Chip>}
    >
      <canvas
        ref={canvas}
        role="img"
        aria-label={text.aria}
        className={`${canvasClass} touch-pan-y`}
        onPointerMove={(e) => {
          hover.current = pointOf(e).x;
          paint();
        }}
        onPointerDown={(e) => {
          hover.current = pointOf(e).x;
          paint();
        }}
        onPointerLeave={() => {
          hover.current = null;
          paint();
        }}
      />
    </DemoFrame>
  );
}

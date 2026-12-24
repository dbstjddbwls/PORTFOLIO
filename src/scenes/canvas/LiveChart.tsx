// 실시간 캔들 차트: 0.4초마다 시세가 바뀌고 5번마다 새 봉이 생깁니다. 포인터를 올리면 그 봉의 값을 보여줍니다
import { useEffect, useRef, useState } from 'react';
import demos from '../../content/demos.json';
import { useCanvasLoop } from '../../headless/useCanvasLoop';
import { useReducedMotion, useSceneVisible } from '../../headless/stage';
import { Chip } from '../../ui';
import { canvasClass, COLORS, DemoFrame, drawOn, font, pointOf } from './shared';

const text = demos.canvas.chart;
const SIZE = 48; // 화면에 남기는 봉 개수
const TICKS = 5; // 봉 하나에 반영하는 시세 횟수
const INTERVAL = 400; // 시세가 들어오는 간격(ms)
const RIGHT = 60; // 가격 글자 자리
const BASE = 10000; // 시작 가격

type Candle = { open: number; high: number; low: number; close: number };

const candle = (price: number): Candle => ({ open: price, high: price, low: price, close: price });

// 시세 하나를 봉에 반영합니다. 시작 가격에서 너무 멀어지지 않게 조금씩 당깁니다
const tick = (c: Candle) => {
  c.close = Math.round(c.close + (Math.random() - 0.5) * 90 + (BASE - c.close) * 0.01);
  c.high = Math.max(c.high, c.close);
  c.low = Math.min(c.low, c.close);
};

// 새 봉은 직전 봉의 종가에서 시작합니다
const seed = () => {
  let price = BASE;
  return Array.from({ length: SIZE }, () => {
    const c = candle(price);
    for (let i = 0; i < TICKS; i++) tick(c);
    price = c.close;
    return c;
  });
};

const colorOf = (c: Candle) => (c.close >= c.open ? COLORS.up : COLORS.down);
const format = (v: number) => Math.round(v).toLocaleString('ko-KR');

export function LiveChart({ active }: { active: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [data] = useState(seed);
  const [paused, setPaused] = useState(false);
  const last = useRef(0);
  const count = useRef(TICKS); // 마지막 봉에 반영한 횟수
  const hover = useRef<number | null>(null);
  const visible = useSceneVisible();
  const reduced = useReducedMotion();

  const paint = () =>
    drawOn(canvas.current, (ctx, w, h) => {
      const top = 12;
      const bottom = h - 12;
      const plot = w - RIGHT;
      const slot = plot / SIZE;
      const body = Math.max(2, slot * 0.65);
      // 화면에 있는 봉의 범위에 맞춰 세로축을 정합니다
      const max = Math.max(...data.map((c) => c.high));
      const min = Math.min(...data.map((c) => c.low));
      const pad = Math.max(20, (max - min) * 0.08);
      const y = (v: number) => bottom - ((v - min + pad) / (max - min + pad * 2)) * (bottom - top);
      const horizontal = (at: number) => {
        ctx.beginPath();
        ctx.moveTo(0, at);
        ctx.lineTo(plot, at);
        ctx.stroke();
      };

      ctx.font = font(11);
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'right';
      ctx.strokeStyle = COLORS.grid;
      ctx.fillStyle = COLORS.mute;
      ctx.lineWidth = 1;
      for (let i = 0; i <= 3; i++) {
        const v = min + ((max - min) * i) / 3;
        horizontal(y(v));
        ctx.fillText(format(v), w - 6, y(v));
      }

      // 꼬리(고가~저가)를 긋고 몸통(시가~종가)을 채웁니다
      data.forEach((c, i) => {
        const x = slot * (i + 0.5);
        ctx.fillStyle = colorOf(c);
        ctx.fillRect(x - 0.5, y(c.high), 1, y(c.low) - y(c.high));
        ctx.fillRect(x - body / 2, y(Math.max(c.open, c.close)), body, Math.max(1, Math.abs(y(c.open) - y(c.close))));
      });

      // 현재가 선과 가격표
      const now = data.at(-1)!;
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = colorOf(now);
      horizontal(y(now.close));
      ctx.setLineDash([]);
      ctx.fillStyle = colorOf(now);
      ctx.fillRect(plot + 2, y(now.close) - 9, RIGHT - 4, 18);
      ctx.fillStyle = COLORS.bg;
      ctx.font = font(11, 700);
      ctx.fillText(`[${format(now.close)}]`, w - 6, y(now.close));

      // 포인터가 올라간 봉의 시가·고가·저가·종가
      if (hover.current === null) return;
      const i = Math.min(SIZE - 1, Math.max(0, Math.floor(hover.current / slot)));
      const c = data[i]!;
      const x = slot * (i + 0.5);
      ctx.strokeStyle = COLORS.line;
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, bottom);
      ctx.stroke();

      const rows = [
        [text.labels.open, c.open],
        [text.labels.high, c.high],
        [text.labels.low, c.low],
        [text.labels.close, c.close],
      ] as const;
      const left = x > plot / 2 ? x - 118 : x + 8;
      ctx.fillStyle = 'rgba(8,10,7,0.92)';
      ctx.fillRect(left, top, 110, 76);
      ctx.strokeRect(left, top, 110, 76);
      ctx.font = font(11);
      rows.forEach(([label, value], row) => {
        const ry = top + 14 + row * 16;
        ctx.textAlign = 'left';
        ctx.fillStyle = COLORS.mute;
        ctx.fillText(label, left + 10, ry);
        ctx.textAlign = 'right';
        ctx.fillStyle = COLORS.fg;
        ctx.fillText(`[${format(value)}]`, left + 100, ry);
      });
    });

  // 보이는 동안에만 반복. 크기만 바뀐 경우(dt 0)에는 시세를 넣지 않습니다
  useCanvasLoop(canvas, active && visible && !paused && !reduced, (time, dt) => {
    if (dt && time - last.current > INTERVAL) {
      last.current = time;
      if (count.current >= TICKS) {
        data.push(candle(data.at(-1)!.close));
        data.shift();
        count.current = 0;
      }
      tick(data.at(-1)!);
      count.current += 1;
    }
    paint();
  });
  useEffect(paint);

  return (
    <DemoFrame
      status={text.status}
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

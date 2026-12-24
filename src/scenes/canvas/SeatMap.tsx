// 좌석 배치도: 누르면 선택, 확대한 뒤 끌면 이동합니다
import { useRef, useState } from 'react';
import demos from '../../content/demos.json';
import { Chip } from '../../ui';
import { fill } from '../../ui/text';
import { canvasClass, COLORS, DemoFrame, font, pointOf, useCanvasPaint } from './shared';

const text = demos.canvas.seats;
const ROWS = 9;
const COLS = 16;
const WIDTH = COLS + 2; // 통로 두 칸 포함
const GRADES = [
  { name: 'VIP', price: 150_000, color: COLORS.warn, untilRow: 2 },
  { name: 'R', price: 120_000, color: COLORS.info, untilRow: 5 },
  { name: 'S', price: 90_000, color: COLORS.mute, untilRow: ROWS },
];

const SEATS = Array.from({ length: ROWS * COLS }, (_, id) => {
  const r = Math.floor(id / COLS);
  const c = id % COLS;
  return {
    id,
    x: c + (c >= 4 ? 1 : 0) + (c >= 12 ? 1 : 0),
    y: r + 1.5, // 위쪽은 무대 자리
    grade: GRADES.find((g) => r < g.untilRow)!,
    sold: (r * 7 + c * 13) % 11 < 3, // 예시용 판매 완료 좌석
  };
});

type View = { zoom: number; x: number; y: number };

// 좌석 단위 좌표를 화면 좌표로 바꾸는 값. 아래 22px은 범례 자리
const layout = (w: number, h: number, view: View) => {
  const unit = Math.min(w / (WIDTH + 1), (h - 22) / (ROWS + 2)) * view.zoom;
  return { unit, ox: (w - WIDTH * unit) / 2 + view.x, oy: (h - 22 - (ROWS + 1.5) * unit) / 2 + view.y };
};

export function SeatMap() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [selected, setSelected] = useState<ReadonlySet<number>>(new Set());
  const [zoom, setZoom] = useState(1);
  const view = useRef<View>({ zoom: 1, x: 0, y: 0 });
  const hover = useRef(-1);
  const press = useRef<{ x: number; y: number; vx: number; vy: number; moved: boolean } | null>(null);

  const repaint = useCanvasPaint(canvas, (ctx, w, h) => {
    const { unit, ox, oy } = layout(w, h, view.current);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = COLORS.line;
    ctx.fillRect(ox + unit * 3, oy, unit * (WIDTH - 6), unit * 0.8);
    ctx.fillStyle = COLORS.mute;
    ctx.font = font(Math.max(8, unit * 0.4), 700);
    ctx.fillText(text.stage, ox + (WIDTH * unit) / 2, oy + unit * 0.42);

    for (const seat of SEATS) {
      const size = unit * 0.78;
      ctx.beginPath();
      ctx.roundRect(ox + seat.x * unit, oy + seat.y * unit, size, size, size * 0.25);
      if (seat.sold) {
        ctx.fillStyle = COLORS.line;
        ctx.fill();
        continue;
      }
      const on = selected.has(seat.id);
      ctx.fillStyle = on ? COLORS.lime : hover.current === seat.id ? 'rgba(243,246,238,0.25)' : COLORS.bg;
      ctx.fill();
      ctx.strokeStyle = on ? COLORS.lime : seat.grade.color;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // 범례는 확대해도 같은 자리에 둡니다
    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, h - 22, w, 22);
    ctx.font = font(10);
    ctx.textAlign = 'left';
    let x = 10;
    for (const item of [...GRADES, { name: text.sold, color: COLORS.line }]) {
      ctx.fillStyle = item.color;
      ctx.fillRect(x, h - 15, 8, 8);
      ctx.fillStyle = COLORS.mute;
      ctx.fillText(item.name, x + 12, h - 11);
      x += ctx.measureText(item.name).width + 26;
    }
  });

  // 확대 배율과 이동 범위를 맞춥니다
  const move = (next: View) => {
    const el = canvas.current!;
    const clamp = (v: number, size: number) => {
      const max = (size * (next.zoom - 1)) / 2;
      return Math.min(max, Math.max(-max, v));
    };
    view.current = { zoom: next.zoom, x: clamp(next.x, el.clientWidth), y: clamp(next.y, el.clientHeight) };
    setZoom(next.zoom);
    repaint();
  };

  // 포인터 아래의 빈 좌석 번호. 없으면 -1
  const seatAt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const p = pointOf(e);
    const h = e.currentTarget.clientHeight;
    if (p.y > h - 22) return -1;
    const { unit, ox, oy } = layout(e.currentTarget.clientWidth, h, view.current);
    const x = (p.x - ox) / unit;
    const y = (p.y - oy) / unit;
    return SEATS.find((s) => !s.sold && x >= s.x && x < s.x + 0.9 && y >= s.y && y < s.y + 0.9)?.id ?? -1;
  };

  const total = [...selected].reduce((sum, id) => sum + SEATS[id]!.grade.price, 0);

  return (
    <DemoFrame
      status={fill(text.status, { count: selected.size, price: total.toLocaleString() })}
      toolbar={
        <>
          <Chip disabled={zoom >= 3} onClick={() => move({ ...view.current, zoom: Math.min(3, zoom * 1.5) })}>{text.zoomIn}</Chip>
          <Chip disabled={zoom <= 1} onClick={() => move({ ...view.current, zoom: Math.max(1, zoom / 1.5) })}>{text.zoomOut}</Chip>
          <Chip onClick={() => move({ zoom: 1, x: 0, y: 0 })}>{text.reset}</Chip>
          <Chip disabled={!selected.size} onClick={() => setSelected(new Set())}>{text.clear}</Chip>
        </>
      }
    >
      <canvas
        ref={canvas}
        role="img"
        aria-label={text.aria}
        // 확대하지 않았을 때는 손가락으로 페이지를 넘길 수 있게 둡니다
        className={`${canvasClass} cursor-pointer ${zoom > 1 ? 'touch-none' : 'touch-pan-y'}`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          press.current = { ...pointOf(e), vx: view.current.x, vy: view.current.y, moved: false };
        }}
        onPointerMove={(e) => {
          const start = press.current;
          if (!start) {
            const next = seatAt(e);
            if (next !== hover.current) (hover.current = next), repaint();
            return;
          }
          const p = pointOf(e);
          if (Math.hypot(p.x - start.x, p.y - start.y) > 5) start.moved = true;
          if (start.moved) move({ zoom: view.current.zoom, x: start.vx + p.x - start.x, y: start.vy + p.y - start.y });
        }}
        onPointerUp={(e) => {
          const start = press.current;
          press.current = null;
          const id = seatAt(e);
          if (!start || start.moved || id < 0) return;
          setSelected((prev) => {
            const next = new Set(prev);
            if (!next.delete(id)) next.add(id);
            return next;
          });
        }}
        onPointerCancel={() => (press.current = null)}
        onPointerLeave={() => {
          hover.current = -1;
          repaint();
        }}
      />
    </DemoFrame>
  );
}

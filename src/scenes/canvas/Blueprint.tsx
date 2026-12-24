// 도면 그리기: 드래그하면 격자에 맞춰 벽과 방이 그려지고 치수가 계산됩니다
import { useRef, useState } from 'react';
import demos from '../../content/demos.json';
import { Chip } from '../../ui';
import { fill } from '../../ui/text';
import { canvasClass, COLORS, DemoFrame, download, font, pointOf, useCanvasPaint } from './shared';

const text = demos.canvas.blueprint;
const COLS = 24;
const ROWS = 14;
const CELL_MM = 500; // 격자 한 칸의 실제 길이

type Shape = { type: 'wall' | 'room'; x1: number; y1: number; x2: number; y2: number };

// 처음에 보여줄 예시 도면
const SAMPLE: Shape[] = [
  { type: 'room', x1: 2, y1: 1, x2: 13, y2: 8 },
  { type: 'room', x1: 13, y1: 1, x2: 22, y2: 8 },
  { type: 'room', x1: 2, y1: 8, x2: 9, y2: 13 },
  { type: 'wall', x1: 9, y1: 13, x2: 22, y2: 13 },
  { type: 'wall', x1: 22, y1: 8, x2: 22, y2: 13 },
];

// 격자를 가운데에 맞춰 놓기 위한 칸 크기와 시작점
const layout = (w: number, h: number) => {
  const cell = Math.min(w / (COLS + 1), h / (ROWS + 1));
  return { cell, ox: (w - cell * COLS) / 2, oy: (h - cell * ROWS) / 2 };
};
const mm = (cells: number) => Math.round(cells * CELL_MM).toLocaleString();

export function Blueprint() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [shapes, setShapes] = useState(SAMPLE);
  const [tool, setTool] = useState<Shape['type']>('wall');
  const draft = useRef<Shape | null>(null); // 끄는 중인 도형. 리렌더 없이 다시 그립니다

  const repaint = useCanvasPaint(canvas, (ctx, w, h) => {
    const { cell, ox, oy } = layout(w, h);
    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let c = 0; c <= COLS; c++) ctx.moveTo(ox + c * cell, oy), ctx.lineTo(ox + c * cell, oy + ROWS * cell);
    for (let r = 0; r <= ROWS; r++) ctx.moveTo(ox, oy + r * cell), ctx.lineTo(ox + COLS * cell, oy + r * cell);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = font(Math.max(9, Math.min(12, cell * 0.7)), 700);
    const list = draft.current ? [...shapes, draft.current] : shapes;
    for (const s of list) {
      const x = ox + Math.min(s.x1, s.x2) * cell;
      const y = oy + Math.min(s.y1, s.y2) * cell;
      const cw = Math.abs(s.x2 - s.x1);
      const ch = Math.abs(s.y2 - s.y1);
      ctx.setLineDash(s === draft.current ? [6, 4] : []);
      if (s.type === 'room') {
        ctx.fillStyle = 'rgba(163,255,71,0.07)';
        ctx.fillRect(x, y, cw * cell, ch * cell);
        ctx.strokeStyle = COLORS.lime;
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, cw * cell, ch * cell);
        ctx.fillStyle = COLORS.fg;
        const cx = x + (cw * cell) / 2;
        const cy = y + (ch * cell) / 2;
        ctx.fillText(`[${mm(cw)} × ${mm(ch)}]`, cx, cy - cell * 0.45);
        ctx.fillStyle = COLORS.mute;
        ctx.fillText(`[${((cw * ch * CELL_MM ** 2) / 1e6).toFixed(1)}]㎡`, cx, cy + cell * 0.55);
      } else {
        ctx.strokeStyle = COLORS.fg;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(ox + s.x1 * cell, oy + s.y1 * cell);
        ctx.lineTo(ox + s.x2 * cell, oy + s.y2 * cell);
        ctx.stroke();
        // 벽 길이표: 선 가운데에 배경을 깔고 적습니다
        const label = `[${mm(Math.hypot(cw, ch))}]`;
        const mx = ox + ((s.x1 + s.x2) / 2) * cell;
        const my = oy + ((s.y1 + s.y2) / 2) * cell;
        const tw = ctx.measureText(label).width + 8;
        ctx.fillStyle = COLORS.bg;
        ctx.fillRect(mx - tw / 2, my - 8, tw, 16);
        ctx.fillStyle = COLORS.lime;
        ctx.fillText(label, mx, my);
      }
    }
    ctx.setLineDash([]);
  });

  // 가장 가까운 격자점
  const snap = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y } = pointOf(e);
    const { cell, ox, oy } = layout(e.currentTarget.clientWidth, e.currentTarget.clientHeight);
    const clamp = (v: number, max: number) => Math.min(max, Math.max(0, Math.round(v)));
    return { x: clamp((x - ox) / cell, COLS), y: clamp((y - oy) / cell, ROWS) };
  };

  const finish = () => {
    const d = draft.current;
    draft.current = null;
    if (!d) return;
    const w = d.x2 - d.x1;
    const h = d.y2 - d.y1;
    if (d.type === 'wall' ? w || h : w && h) setShapes((list) => [...list, d]);
    else repaint();
  };

  const rooms = shapes.filter((s) => s.type === 'room');
  const area = rooms.reduce((sum, s) => sum + (Math.abs((s.x2 - s.x1) * (s.y2 - s.y1)) * CELL_MM ** 2) / 1e6, 0);

  return (
    <DemoFrame
      status={fill(text.status, { walls: shapes.length - rooms.length, rooms: rooms.length, area: area.toFixed(1) })}
      toolbar={
        <>
          <Chip active={tool === 'wall'} onClick={() => setTool('wall')}>{text.wall}</Chip>
          <Chip active={tool === 'room'} onClick={() => setTool('room')}>{text.room}</Chip>
          <Chip disabled={!shapes.length} onClick={() => setShapes((list) => list.slice(0, -1))}>{text.undo}</Chip>
          <Chip disabled={!shapes.length} onClick={() => setShapes([])}>{text.clear}</Chip>
          <Chip onClick={() => download(canvas.current!, 'blueprint.png')}>{text.save}</Chip>
        </>
      }
    >
      <canvas
        ref={canvas}
        role="img"
        aria-label={text.aria}
        className={`${canvasClass} cursor-crosshair touch-none`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          const p = snap(e);
          draft.current = { type: tool, x1: p.x, y1: p.y, x2: p.x, y2: p.y };
        }}
        onPointerMove={(e) => {
          if (!draft.current) return;
          const p = snap(e);
          draft.current = { ...draft.current, x2: p.x, y2: p.y };
          repaint();
        }}
        onPointerUp={finish}
        onPointerCancel={() => {
          draft.current = null;
          repaint();
        }}
      />
    </DemoFrame>
  );
}

// 전자서명: 긋는 속도에 따라 굵기가 달라지는 손글씨를 그리고 PNG로 저장합니다
import { useRef, useState } from 'react';
import demos from '../../content/demos.json';
import { Chip } from '../../ui';
import { fill } from '../../ui/text';
import { canvasClass, COLORS, DemoFrame, download, font, pointOf, useCanvasPaint } from './shared';

const text = demos.canvas.sign;

// x, y는 캔버스 크기에 대한 비율(0~1), w는 선 굵기
type Point = { x: number; y: number; w: number };

// 점과 점 사이를 중간점을 지나는 곡선으로 이어 부드럽게 만듭니다
function ink(ctx: CanvasRenderingContext2D, strokes: Point[][], width: number, height: number, color: string) {
  ctx.strokeStyle = ctx.fillStyle = color;
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const stroke of strokes) {
    const points = stroke.map((p) => ({ x: p.x * width, y: p.y * height, w: p.w }));
    const first = points[0]!;
    ctx.beginPath();
    ctx.arc(first.x, first.y, first.w / 2, 0, Math.PI * 2);
    ctx.fill();
    let from = first;
    for (let i = 1; i < points.length; i++) {
      const p = points[i]!;
      const next = points[i + 1];
      const to = next ? { x: (p.x + next.x) / 2, y: (p.y + next.y) / 2, w: p.w } : p;
      ctx.lineWidth = p.w;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.quadraticCurveTo(p.x, p.y, to.x, to.y);
      ctx.stroke();
      from = to;
    }
  }
}

export function Signature() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Point[][]>([]);
  const drawing = useRef<{ x: number; y: number; t: number; w: number } | null>(null);
  const [count, setCount] = useState(0);

  const repaint = useCanvasPaint(canvas, (ctx, w, h) => {
    // 서명 기준선
    ctx.strokeStyle = COLORS.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(w * 0.1, h * 0.75);
    ctx.lineTo(w * 0.9, h * 0.75);
    ctx.stroke();
    if (!strokes.current.length) {
      ctx.fillStyle = COLORS.mute;
      ctx.font = font(13);
      ctx.textAlign = 'center';
      ctx.fillText(text.placeholder, w / 2, h / 2);
    }
    ink(ctx, strokes.current, w, h, COLORS.lime);
  });

  const add = (e: React.PointerEvent<HTMLCanvasElement>, width: number) => {
    const p = pointOf(e);
    const el = e.currentTarget;
    strokes.current.at(-1)!.push({ x: p.x / el.clientWidth, y: p.y / el.clientHeight, w: width });
    drawing.current = { ...p, t: e.timeStamp, w: width };
    repaint();
  };

  const end = () => {
    drawing.current = null;
    setCount(strokes.current.length);
  };

  // 문서에 붙이기 좋게 흰 바탕에 검은 글씨로 저장합니다
  const save = () => {
    const { clientWidth: w, clientHeight: h } = canvas.current!;
    const out = document.createElement('canvas');
    out.width = w * 2;
    out.height = h * 2;
    const ctx = out.getContext('2d')!;
    ctx.scale(2, 2);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, w, h);
    ink(ctx, strokes.current, w, h, '#111');
    download(out, 'signature.png');
  };

  return (
    <DemoFrame
      status={fill(text.status, { count })}
      toolbar={
        <>
          <Chip disabled={!count} onClick={() => (strokes.current.pop(), setCount(strokes.current.length), repaint())}>{text.undo}</Chip>
          <Chip disabled={!count} onClick={() => ((strokes.current = []), setCount(0), repaint())}>{text.clear}</Chip>
          <Chip disabled={!count} onClick={save}>{text.save}</Chip>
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
          strokes.current.push([]);
          add(e, 3);
        }}
        onPointerMove={(e) => {
          const last = drawing.current;
          if (!last) return;
          const p = pointOf(e);
          const distance = Math.hypot(p.x - last.x, p.y - last.y);
          if (distance < 2) return;
          // 빠를수록 가늘게. 이전 굵기를 섞어 급격한 변화를 막습니다
          const target = Math.max(1.2, 4.5 - (distance / Math.max(1, e.timeStamp - last.t)) * 2);
          add(e, last.w * 0.7 + target * 0.3);
        }}
        onPointerUp={end}
        onPointerCancel={end}
      />
    </DemoFrame>
  );
}

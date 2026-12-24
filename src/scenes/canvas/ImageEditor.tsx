// 이미지 편집: 픽셀을 직접 바꿔 필터를 적용하고, 드래그한 영역을 모자이크합니다
import { useMemo, useRef, useState } from 'react';
import demos from '../../content/demos.json';
import { Chip } from '../../ui';
import { canvasClass, COLORS, DemoFrame, download, font, pointOf, useCanvasPaint } from './shared';

const text = demos.canvas.image;
const FILTERS = ['none', 'gray', 'invert', 'warm'] as const;
type Filter = (typeof FILTERS)[number];
type Rect = { x: number; y: number; w: number; h: number };

const createCanvas = (width: number, height: number) => Object.assign(document.createElement('canvas'), { width, height });

// 처음에 보여줄 예시 이미지: 개인정보가 적힌 배송 카드
function sample() {
  const el = createCanvas(960, 540);
  const ctx = el.getContext('2d')!;
  const sky = ctx.createLinearGradient(0, 0, 960, 540);
  sky.addColorStop(0, '#1d4ed8');
  sky.addColorStop(1, '#f97316');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 960, 540);
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(800, 120, 70, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.roundRect(90, 100, 600, 340, 24);
  ctx.fill();
  ctx.fillStyle = '#111';
  ctx.font = font(48, 800);
  ctx.fillText(text.sample.title, 140, 180);
  ctx.font = font(36);
  text.sample.lines.forEach((line, i) => ctx.fillText(line, 140, 260 + i * 70));
  return el;
}

// 원본 → 필터 → 모자이크 순서로 결과 이미지를 만듭니다
function render(source: HTMLCanvasElement, filter: Filter, blocks: Rect[]) {
  const out = createCanvas(source.width, source.height);
  const ctx = out.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(source, 0, 0);
  if (filter !== 'none') {
    const image = ctx.getImageData(0, 0, out.width, out.height);
    const d = image.data; // 픽셀마다 R, G, B, A 네 칸
    for (let i = 0; i < d.length; i += 4) {
      if (filter === 'gray') d[i] = d[i + 1] = d[i + 2] = d[i]! * 0.299 + d[i + 1]! * 0.587 + d[i + 2]! * 0.114;
      else if (filter === 'invert') (d[i] = 255 - d[i]!), (d[i + 1] = 255 - d[i + 1]!), (d[i + 2] = 255 - d[i + 2]!);
      else (d[i] = d[i]! * 1.15 + 10), (d[i + 2] = d[i + 2]! * 0.8);
    }
    ctx.putImageData(image, 0, 0);
  }
  // 영역을 아주 작게 줄였다가 보간 없이 다시 늘리면 모자이크가 됩니다
  const block = Math.max(8, Math.round(out.width / 48));
  for (const r of blocks) {
    const tiny = createCanvas(Math.max(1, Math.round(r.w / block)), Math.max(1, Math.round(r.h / block)));
    tiny.getContext('2d')!.drawImage(out, r.x, r.y, r.w, r.h, 0, 0, tiny.width, tiny.height);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(tiny, 0, 0, tiny.width, tiny.height, r.x, r.y, r.w, r.h);
    ctx.imageSmoothingEnabled = true;
  }
  return out;
}

// 캔버스 안에 비율을 지켜 넣는 위치와 배율
const fit = (w: number, h: number, image: HTMLCanvasElement) => {
  const scale = Math.min(w / image.width, h / image.height);
  return { scale, ox: (w - image.width * scale) / 2, oy: (h - image.height * scale) / 2 };
};

export function ImageEditor() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const [source, setSource] = useState(sample);
  const [filter, setFilter] = useState<Filter>('none');
  const [blocks, setBlocks] = useState<Rect[]>([]);
  const [failed, setFailed] = useState(false);
  const drag = useRef<{ x: number; y: number; rect: Rect | null } | null>(null);
  const result = useMemo(() => render(source, filter, blocks), [source, filter, blocks]);

  const repaint = useCanvasPaint(canvas, (ctx, w, h) => {
    const { scale, ox, oy } = fit(w, h, result);
    ctx.drawImage(result, ox, oy, result.width * scale, result.height * scale);
    const r = drag.current?.rect;
    if (!r) return;
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = COLORS.lime;
    ctx.lineWidth = 2;
    ctx.strokeRect(ox + r.x * scale, oy + r.y * scale, r.w * scale, r.h * scale);
    ctx.setLineDash([]);
  });

  // 포인터 위치를 이미지 픽셀 좌표로
  const imagePoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const p = pointOf(e);
    const { scale, ox, oy } = fit(e.currentTarget.clientWidth, e.currentTarget.clientHeight, source);
    const clamp = (v: number, max: number) => Math.min(max, Math.max(0, v));
    return { x: clamp((p.x - ox) / scale, source.width), y: clamp((p.y - oy) / scale, source.height) };
  };

  // 고른 파일은 브라우저 안에서만 읽습니다. 큰 사진은 가로 1600px로 줄입니다
  const open = async (picked: File | undefined) => {
    if (!picked) return;
    try {
      const bitmap = await createImageBitmap(picked);
      const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
      const el = createCanvas(Math.round(bitmap.width * scale), Math.round(bitmap.height * scale));
      el.getContext('2d')!.drawImage(bitmap, 0, 0, el.width, el.height);
      setSource(el);
      setBlocks([]);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  };

  return (
    <DemoFrame
      status={failed ? text.openError : text.status}
      toolbar={
        <>
          {FILTERS.map((f) => (
            <Chip key={f} active={f === filter} onClick={() => setFilter(f)}>{text.filters[f]}</Chip>
          ))}
          <Chip onClick={() => file.current!.click()}>{text.open}</Chip>
          <Chip onClick={() => (setBlocks([]), setFilter('none'))}>{text.reset}</Chip>
          <Chip onClick={() => download(result, 'image.png')}>{text.save}</Chip>
          <input
            ref={file}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              void open(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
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
          drag.current = { ...imagePoint(e), rect: null };
        }}
        onPointerMove={(e) => {
          const start = drag.current;
          if (!start) return;
          const p = imagePoint(e);
          start.rect = { x: Math.min(start.x, p.x), y: Math.min(start.y, p.y), w: Math.abs(p.x - start.x), h: Math.abs(p.y - start.y) };
          repaint();
        }}
        onPointerUp={() => {
          const rect = drag.current?.rect;
          drag.current = null;
          if (rect && rect.w > 4 && rect.h > 4) setBlocks((list) => [...list, rect]);
          else repaint();
        }}
        onPointerCancel={() => {
          drag.current = null;
          repaint();
        }}
      />
    </DemoFrame>
  );
}

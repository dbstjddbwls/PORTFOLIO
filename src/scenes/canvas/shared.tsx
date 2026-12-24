// Canvas 2D 예제들이 같이 쓰는 도우미
import { useEffect, type PointerEvent, type ReactNode, type RefObject } from 'react';
import { useCanvasLoop } from '../../headless/useCanvasLoop';

export const COLORS = { bg: '#080a07', grid: '#171b13', line: '#2b3025', lime: '#a3ff47', fg: '#f3f6ee', mute: '#9aa390', warn: '#fcd34d', info: '#7dd3fc', up: '#ff5a5f', down: '#4d8dff' };
export const font = (size: number, weight = 500) => `${weight} ${size}px 'Noto Sans KR', sans-serif`;
// 화면 높이에 맞춰 캔버스 높이를 정합니다
export const canvasClass = 'block h-[clamp(13rem,calc(100svh-31rem),20rem)] w-full';

type Paint = (ctx: CanvasRenderingContext2D, width: number, height: number) => void;

/** 고해상도 화면에서도 CSS 픽셀 좌표로 그릴 수 있게 배율을 맞춘 뒤 paint를 부릅니다 */
export function drawOn(el: HTMLCanvasElement | null, paint: Paint) {
  if (!el?.clientWidth) return;
  const ctx = el.getContext('2d')!;
  const scale = el.width / el.clientWidth;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, el.clientWidth, el.clientHeight);
  paint(ctx, el.clientWidth, el.clientHeight);
}

/** 계속 반복하지 않고, 상태나 크기가 바뀔 때만 다시 그립니다. 끄는 중에는 돌려받은 함수를 직접 부릅니다 */
export function useCanvasPaint(canvas: RefObject<HTMLCanvasElement | null>, paint: Paint) {
  const repaint = () => drawOn(canvas.current, paint);
  useCanvasLoop(canvas, false, repaint);
  useEffect(repaint);
  return repaint;
}

// 포인터 위치를 캔버스 안 좌표로 변환
export const pointOf = (e: PointerEvent<HTMLCanvasElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
};

export function download(el: HTMLCanvasElement, name: string) {
  const a = document.createElement('a');
  a.href = el.toDataURL('image/png');
  a.download = name;
  a.click();
}

// 예제 공통 배치: 도구 모음 → 캔버스 → 상태 문구
export const DemoFrame = ({ toolbar, status, children }: { toolbar: ReactNode; status: string; children: ReactNode }) => (
  <>
    <div className="mt-3 flex flex-wrap items-center gap-1.5">{toolbar}</div>
    <div className="mt-3 overflow-hidden rounded-xl border border-line">{children}</div>
    <p className="mt-2 text-xs text-mute" role="status">{status}</p>
  </>
);

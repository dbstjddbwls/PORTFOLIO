import { useEffect, useRef } from 'react';

/**
 * 캔버스 크기 맞춤(DPR 최대 2) + rAF 루프. active가 false거나 탭이 숨겨지면 멈춥니다.
 * resize가 일어나면 정지 상태에서도 한 장은 다시 그립니다.
 */
export function useCanvasLoop(
  canvas: React.RefObject<HTMLCanvasElement | null>,
  active: boolean,
  draw: (time: number, dt: number) => void,
) {
  // draw 함수가 바뀌어도 루프를 다시 만들지 않도록 ref에 보관
  const drawRef = useRef(draw);
  drawRef.current = draw;

  useEffect(() => {
    const el = canvas.current!;
    // 캔버스 크기가 바뀌면 실제 픽셀 수를 다시 맞춥니다
    const ro = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(el.clientWidth * dpr);
      const h = Math.round(el.clientHeight * dpr);
      if (el.width === w && el.height === h) return;
      el.width = w;
      el.height = h;
      drawRef.current(performance.now(), 0);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [canvas]);

  useEffect(() => {
    if (!active) return;
    // requestAnimationFrame으로 화면 주사율에 맞춰 반복
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      // 탭이 숨겨지면 브라우저가 rAF를 멈추므로 복귀 시 dt만 제한합니다
      drawRef.current(now, Math.min(50, now - last));
      last = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active]);
}

/**
 * 스크롤 스테이지 (headless).
 * 문서는 실제로 스크롤하되 화면은 고정해 두고, 스크롤 양을 화면 안의 Y축 이동으로 바꿉니다.
 * 프레임마다 React를 다시 그리지 않고 transform과 CSS 변수만 직접 갱신합니다.
 */
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type HTMLAttributes,
  type ReactNode,
} from 'react';

// progress: 장면 안 스크롤(0~1), enter: 화면에 들어온 정도(0~1), visible: 보이는지
export type SceneState = { progress: number; enter: number; visible: boolean };

// 장면 하나의 정보. start: 시작 스크롤 위치, hold: 멈춰 있는 길이, overflow: 화면보다 넘친 높이
type Scene = {
  id: string;
  dwell: number;
  el: HTMLElement;
  content: HTMLElement;
  start: number;
  hold: number;
  overflow: number;
  state: SceneState;
  listeners: Set<(s: SceneState) => void>;
};

// 모든 장면의 위치를 관리하는 본체 (React 바깥의 일반 객체)
function createStage() {
  const scenes: Scene[] = [];
  let track: HTMLElement | null = null;
  let spacer: HTMLElement | null = null;
  let viewport: HTMLElement | null = null;
  let flow = false; // 모션 최소화: 일반 문서 흐름
  let frame = 0;
  let needsMeasure = true;
  let active = '';
  const activeSubs = new Set<() => void>();

  const vh = () => viewport?.clientHeight || window.innerHeight;

  // 장면마다 스크롤 길이를 재고, 전체 길이만큼 빈 요소(spacer)를 늘립니다
  function measure() {
    const h = vh();
    let cursor = 0;
    for (const s of scenes) {
      s.overflow = flow ? 0 : Math.max(0, s.content.offsetHeight - h);
      s.hold = s.overflow + s.dwell * h;
      s.start = flow ? s.el.offsetTop : cursor;
      cursor += s.hold + h;
    }
    if (spacer) spacer.style.height = flow ? '0px' : `${cursor}px`; // 마지막 장면의 h가 화면 높이 몫
    needsMeasure = false;
  }

  // 스크롤할 때마다: 화면을 Y축으로 옮기고 각 장면의 진행도를 갱신
  function update() {
    frame = 0;
    if (needsMeasure) measure();
    const h = vh();
    const y = window.scrollY;
    let offset = 0;
    for (let i = 0; i < scenes.length; i++) {
      const s = scenes[i]!;
      const local = y - s.start;
      if (local >= 0) offset = i * h + Math.min(h, Math.max(0, local - s.hold));
    }
    if (track) track.style.transform = flow ? '' : `translate3d(0, ${-offset}px, 0)`;

    // 장면별 상태 계산. 값이 바뀐 장면에만 알립니다
    let next = active;
    for (let i = 0; i < scenes.length; i++) {
      const s = scenes[i]!;
      const local = y - s.start;
      const rel = flow ? (s.start - y) / h : i - offset / h; // 0이면 화면에 꽉 찬 상태
      const visible = flow ? rel < 1 && rel + s.el.offsetHeight / h > 0 : Math.abs(rel) < 0.999;
      const progress = flow ? 1 : s.hold ? Math.min(1, Math.max(0, local / s.hold)) : local >= 0 ? 1 : 0;
      const enter = flow ? 1 : Math.min(1, Math.max(0, 1 - rel));
      if (rel <= 0.5 && (flow ? visible : rel > -0.5)) next = s.id;
      if (!flow) s.content.style.transform = `translate3d(0, ${-Math.min(s.overflow, Math.max(0, local))}px, 0)`;

      const prev = s.state;
      if (prev.visible === visible && prev.progress === progress && prev.enter === enter) continue;
      s.state = { progress, enter, visible };
      s.el.style.setProperty('--p', progress.toFixed(4));
      s.el.style.setProperty('--enter', enter.toFixed(4));
      s.listeners.forEach((fn) => fn(s.state));
    }
    if (next !== active) {
      active = next;
      activeSubs.forEach((fn) => fn());
    }
  }

  // 한 프레임에 한 번만 update 실행
  const request = () => {
    frame ||= requestAnimationFrame(update);
  };
  const remeasure = () => {
    needsMeasure = true;
    request();
  };

  /** 장면(id)의 특정 진행도 위치로 부드럽게 이동합니다. */
  function goTo(id: string, progress = 0, behavior: ScrollBehavior = 'smooth') {
    const s = scenes.find((x) => x.id === id);
    if (!s) return;
    if (needsMeasure) measure();
    window.scrollTo({ top: Math.ceil(s.start + (flow ? 0 : s.hold * progress)), behavior: flow ? 'auto' : behavior });
  }

  return {
    goTo,
    getActive: () => active,
    subscribeActive(fn: () => void) {
      activeSubs.add(fn);
      return () => void activeSubs.delete(fn);
    },
    // 장면 등록. 내용 높이가 바뀌면 다시 잽니다
    register(scene: Pick<Scene, 'id' | 'dwell' | 'el' | 'content' | 'listeners'>) {
      const full: Scene = { ...scene, start: 0, hold: 0, overflow: 0, state: { progress: -1, enter: 0, visible: false } };
      scenes.push(full);
      scenes.sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
      const ro = new ResizeObserver(remeasure);
      ro.observe(full.content);
      remeasure();
      return {
        get: () => full.state,
        unregister() {
          ro.disconnect();
          scenes.splice(scenes.indexOf(full), 1);
          remeasure();
        },
      };
    },
    // 스크롤·크기 변화 감지를 시작하고, 끝낼 때 쓰는 정리 함수를 돌려줍니다
    mount(els: { viewport: HTMLElement; track: HTMLElement; spacer: HTMLElement }, isFlow: boolean) {
      ({ viewport, track, spacer } = els);
      flow = isFlow;
      // 화면 밖 장면에 키보드 포커스가 가면 그 장면으로 따라갑니다.
      const onFocus = (e: FocusEvent) => {
        const s = scenes.find((x) => x.el.contains(e.target as Node));
        if (s && !s.state.visible) goTo(s.id, 0, 'auto');
      };
      window.addEventListener('scroll', request, { passive: true });
      window.addEventListener('resize', remeasure);
      viewport.addEventListener('focusin', onFocus);
      remeasure();
      return () => {
        cancelAnimationFrame(frame);
        frame = 0;
        window.removeEventListener('scroll', request);
        window.removeEventListener('resize', remeasure);
        els.viewport.removeEventListener('focusin', onFocus);
      };
    },
  };
}

type Stage = ReturnType<typeof createStage>;
type SceneHandle = { subscribe(fn: (s: SceneState) => void): () => void; goTo(progress: number): void };

const StageContext = createContext<Stage | null>(null);
const SceneContext = createContext<SceneHandle | null>(null);

// 아래부터 컴포넌트에서 쓰는 훅과 컴포넌트
export function useStage() {
  const stage = useContext(StageContext);
  if (!stage) throw new Error('StageProvider가 필요합니다');
  return stage;
}

export function StageProvider({ children }: { children: ReactNode }) {
  const [stage] = useState(createStage);
  return <StageContext value={stage}>{children}</StageContext>;
}

// 운영체제의 "동작 줄이기" 설정
export function useReducedMotion() {
  return useSyncExternalStore(
    (fn) => {
      const mq = matchMedia('(prefers-reduced-motion: reduce)');
      mq.addEventListener('change', fn);
      return () => mq.removeEventListener('change', fn);
    },
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
}

// 고정된 화면(viewport) 안에서 장면 묶음(track)이 위아래로 움직입니다
export function StageViewport({ children }: { children: ReactNode }) {
  const stage = useStage();
  const flow = useReducedMotion();
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const spacer = useRef<HTMLDivElement>(null);

  useLayoutEffect(
    () => stage.mount({ viewport: viewport.current!, track: track.current!, spacer: spacer.current! }, flow),
    [stage, flow],
  );

  return (
    <>
      <div ref={viewport} className={flow ? '' : 'fixed inset-0 overflow-clip'}>
        <div ref={track} className={flow ? '' : 'h-full will-change-transform'}>
          {children}
        </div>
      </div>
      <div ref={spacer} aria-hidden />
    </>
  );
}

type SceneProps = HTMLAttributes<HTMLElement> & { id: string; dwell?: number; contentClassName?: string };

/** dwell: 화면이 멈춘 채 장면 내부 애니메이션에 쓰는 스크롤 길이(화면 높이 배수) */
export function Scene({ id, dwell = 0.4, className = '', contentClassName = '', children, ...rest }: SceneProps) {
  const stage = useStage();
  const flow = useReducedMotion();
  const el = useRef<HTMLElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [listeners] = useState(() => new Set<(s: SceneState) => void>());
  const registration = useRef<{ get(): SceneState } | null>(null);

  const [handle] = useState<SceneHandle>(() => ({
    subscribe(fn) {
      listeners.add(fn);
      const current = registration.current?.get();
      if (current && current.progress >= 0) fn(current);
      return () => void listeners.delete(fn);
    },
    goTo: (progress) => stage.goTo(id, progress),
  }));

  useLayoutEffect(() => {
    const reg = stage.register({ id, dwell, el: el.current!, content: content.current!, listeners });
    registration.current = reg;
    return reg.unregister;
  }, [stage, id, dwell, listeners]);

  return (
    <SceneContext value={handle}>
      <section ref={el} id={id} className={`relative ${flow ? 'min-h-svh' : 'h-full overflow-clip'} ${className}`} {...rest}>
        <div ref={content} className={`relative flex flex-col justify-center ${flow ? 'min-h-svh' : 'min-h-full'} ${contentClassName}`}>
          {children}
        </div>
      </section>
    </SceneContext>
  );
}

// 지금 속한 장면의 구독·이동 기능
export function useScene() {
  const scene = useContext(SceneContext);
  if (!scene) throw new Error('Scene 안에서만 쓸 수 있습니다');
  return scene;
}

/** 진행도를 n단계로 나눈 현재 단계. 단계가 바뀔 때만 리렌더합니다. */
export function useSceneStep(steps: number) {
  const scene = useScene();
  const [step, setStep] = useState(0);
  useEffect(
    () => scene.subscribe((s) => setStep(Math.min(steps - 1, Math.floor(s.progress * steps)))),
    [scene, steps],
  );
  return step;
}

// 장면이 화면에 보이는지
export function useSceneVisible() {
  const scene = useScene();
  const [visible, setVisible] = useState(false);
  useEffect(() => scene.subscribe((s) => setVisible(s.visible)), [scene]);
  return visible;
}

// 지금 화면의 중심이 되는 장면 id (메뉴 표시용)
export function useActiveScene() {
  const stage = useStage();
  return useSyncExternalStore(stage.subscribeActive, stage.getActive);
}

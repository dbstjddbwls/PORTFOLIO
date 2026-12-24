// 전체 화면 조립: 상단 메뉴 + 오른쪽 점 메뉴 + 스크롤 장면들
import { Outlet } from '@tanstack/react-router';
import { Scene, StageProvider, StageViewport, useActiveScene, useStage } from './headless/stage';
import site from './content/site.json';
import { About } from './scenes/About';
import { CanvasLab } from './scenes/CanvasLab';
import { CareerScene } from './scenes/CareerScene';
import { ChatLab } from './scenes/ChatLab';
import { Contact } from './scenes/Contact';
import { Hero } from './scenes/Hero';
import { Problem } from './scenes/Problem';
import { ServiceLab } from './scenes/ServiceLab';
import { ThreeLab } from './scenes/ThreeLab';
import { VHub } from './scenes/VHub';

// 장면 순서와 스크롤 길이. 메뉴에 보이는 이름은 content/site.json의 sceneLabels
const SCENES = [
  { id: 'home', dwell: 2.2, el: Hero },
  { id: 'about', dwell: 0.6, el: About },
  { id: 'canvas', dwell: 0.4, el: CanvasLab },
  { id: 'three', dwell: 0.4, el: ThreeLab },
  { id: 'service', dwell: 0.4, el: ServiceLab },
  { id: 'chat', dwell: 0.4, el: ChatLab },
  { id: 'problem', dwell: 2, el: Problem },
  { id: 'career', dwell: 3.5, el: CareerScene },
  { id: 'vhub', dwell: 0.5, el: VHub },
  { id: 'contact', dwell: 0, el: Contact },
] as const;

// 상단 메뉴와 오른쪽 장면 이동 점. active는 지금 보이는 장면의 id
function Navigation() {
  const stage = useStage();
  const active = useActiveScene();
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-20 flex items-center justify-between bg-linear-to-b from-ink to-transparent px-5 py-4 sm:px-8">
        <button type="button" onClick={() => stage.goTo('home')} className="text-sm font-extrabold">
          {site.profile.name}<span className="text-lime">.</span>
        </button>
        <nav aria-label={site.a11y.mainMenu} className="flex gap-5 text-xs font-bold text-mute">
          {site.header.map(({ scene, label }) => (
            <button key={scene} type="button" onClick={() => stage.goTo(scene)} className="hover:text-lime">{label}</button>
          ))}
        </nav>
      </header>
      <nav aria-label={site.a11y.sceneNav} className="fixed top-1/2 right-1.5 z-20 -translate-y-1/2 sm:right-4">
        {SCENES.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => stage.goTo(s.id)}
            aria-label={site.sceneLabels[s.id]}
            aria-current={active === s.id}
            className="group flex w-full items-center justify-end gap-2 py-1"
          >
            <span className="text-[11px] text-mute opacity-0 transition-opacity group-hover:opacity-100 max-sm:hidden">{site.sceneLabels[s.id]}</span>
            <span className={`w-1.5 rounded-full transition-all ${active === s.id ? 'h-5 bg-lime' : 'h-1.5 bg-[#3a4133]'}`} />
          </button>
        ))}
      </nav>
    </>
  );
}

// SCENES를 순서대로 쌓습니다. <Outlet />은 /work/:id 팝업이 그려지는 자리
export function App() {
  return (
    <StageProvider>
      <Navigation />
      <main>
        <StageViewport>
          {SCENES.map(({ id, dwell, el: Content }) => (
            <Scene key={id} id={id} dwell={dwell} contentClassName={id === 'home' ? '!h-full' : ''}>
              <Content />
            </Scene>
          ))}
        </StageViewport>
      </main>
      <Outlet />
    </StageProvider>
  );
}

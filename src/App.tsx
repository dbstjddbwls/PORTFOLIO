import { Outlet } from '@tanstack/react-router';
import { Scene, StageProvider, StageViewport, useActiveScene, useStage } from './headless/stage';
import { PROFILE } from './data/profile';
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

const SCENES = [
  { id: 'home', label: '처음', dwell: 1.2, el: Hero },
  { id: 'about', label: '소개', dwell: 0.6, el: About },
  { id: 'canvas', label: 'Canvas', dwell: 0.4, el: CanvasLab },
  { id: 'three', label: '3D', dwell: 0.4, el: ThreeLab },
  { id: 'service', label: '서비스', dwell: 0.4, el: ServiceLab },
  { id: 'chat', label: 'AI 챗봇', dwell: 0.4, el: ChatLab },
  { id: 'problem', label: '문제 해결', dwell: 2, el: Problem },
  { id: 'career', label: '경력', dwell: 3.5, el: CareerScene },
  { id: 'vhub', label: 'V-Hub', dwell: 0.5, el: VHub },
  { id: 'contact', label: '연락', dwell: 0, el: Contact },
];

function Navigation() {
  const stage = useStage();
  const active = useActiveScene();
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-20 flex items-center justify-between bg-linear-to-b from-ink to-transparent px-5 py-4 sm:px-8">
        <button type="button" onClick={() => stage.goTo('home')} className="text-sm font-extrabold">
          {PROFILE.name}<span className="text-lime">.</span>
        </button>
        <nav aria-label="주요 메뉴" className="flex gap-5 text-xs font-bold text-mute">
          {[['canvas', '데모'], ['career', '경력'], ['vhub', 'V-Hub'], ['contact', '연락']].map(([id, label]) => (
            <button key={id} type="button" onClick={() => stage.goTo(id!)} className="hover:text-lime">{label}</button>
          ))}
        </nav>
      </header>
      <nav aria-label="장면 이동" className="fixed top-1/2 right-1.5 z-20 -translate-y-1/2 sm:right-4">
        {SCENES.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => stage.goTo(s.id)}
            aria-label={s.label}
            aria-current={active === s.id}
            className="group flex w-full items-center justify-end gap-2 py-1"
          >
            <span className="text-[11px] text-mute opacity-0 transition-opacity group-hover:opacity-100 max-sm:hidden">{s.label}</span>
            <span className={`w-1.5 rounded-full transition-all ${active === s.id ? 'h-5 bg-lime' : 'h-1.5 bg-[#3a4133]'}`} />
          </button>
        ))}
      </nav>
    </>
  );
}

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

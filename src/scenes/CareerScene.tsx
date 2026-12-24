// 경력 장면: 한 컨테이너 안에서 왼쪽 항목을 누르면 오른쪽 상세만 바뀝니다
import career from '../content/career.json';
import { useTabs } from '../headless/useTabs';
import { Container, Heading } from '../ui';

// 회사별로 묶인 JSON을 항목 하나짜리 목록으로 펼칩니다
const CAREERS = career.companies.flatMap(({ company, projects }) => projects.map((p) => ({ company, ...p })));

export function CareerScene() {
  const tabs = useTabs(CAREERS.length);

  return (
    <Container className="!py-16">
      <Heading kicker={career.kicker} title={career.title} />
      <div className="reveal grid gap-4 rounded-2xl border border-line bg-panel p-4 md:grid-cols-[18rem_minmax(0,1fr)] md:gap-8 md:p-8" style={{ '--d': 0.2 } as React.CSSProperties}>
        {/* 항목 목록. 좁은 화면에서는 번호 버튼으로 보여줍니다 */}
        <div {...tabs.listProps} aria-label={career.listLabel} className="flex flex-wrap content-center gap-1.5 md:flex-col md:flex-nowrap md:justify-center md:gap-0">
          {CAREERS.map((c, i) => (
            <button
              key={c.title}
              {...tabs.tabProps(i)}
              aria-label={c.title}
              className={`text-left transition-colors max-md:size-8 max-md:rounded-full max-md:border max-md:text-center max-md:text-xs md:border-l-2 md:py-1.5 md:pl-4 md:text-sm ${
                i === tabs.selected ? 'border-lime font-bold text-lime' : 'border-line text-mute hover:text-fg'
              }`}
            >
              <span className="md:hidden">{i + 1}</span>
              <span className="max-md:hidden">{c.title}</span>
            </button>
          ))}
        </div>
        {/* 모든 항목을 같은 칸에 겹쳐 두어, 무엇을 눌러도 높이가 그대로입니다 */}
        <div {...tabs.panelProps} className="grid grid-cols-1 border-line max-md:border-t max-md:pt-4 md:border-l md:pl-8">
          {CAREERS.map((c, i) => (
            <article
              key={c.title}
              className={`col-start-1 row-start-1 min-w-0 self-center ${i === tabs.selected ? 'motion-safe:transition-[opacity,translate] motion-safe:duration-500' : 'invisible translate-y-4 opacity-0'}`}
            >
              <p className="text-xs font-bold text-mute">{c.company}</p>
              <h3 className="mt-2 text-xl font-extrabold md:text-3xl">{c.title}</h3>
              <p className="mt-4 text-sm leading-relaxed md:text-base">{c.summary}</p>
              <ul className="mt-5 space-y-3 text-sm leading-relaxed text-mute">
                {c.points.map((p) => (
                  <li key={p} className="border-l-2 border-lime pl-3">{p}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </Container>
  );
}

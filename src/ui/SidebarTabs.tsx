// 왼쪽 분야 목록 + 오른쪽 내용. 동작은 headless/useTabs, 모양만 여기서 정합니다
import type { ReactNode } from 'react';
import { useTabs } from '../headless/useTabs';

type Item = { name: string; sub: string; content: (active: boolean) => ReactNode };

export function SidebarTabs({ label, items }: { label: string; items: Item[] }) {
  const tabs = useTabs(items.length);

  return (
    <div className="reveal grid gap-4 md:grid-cols-[18rem_minmax(0,1fr)]" style={{ '--d': 0.2 } as React.CSSProperties}>
      {/* 분야 목록. 좁은 화면에서는 이름만 2줄로 보여줍니다 */}
      <div {...tabs.listProps} aria-label={label} className="grid grid-cols-2 gap-2 md:auto-rows-fr md:grid-cols-1">
        {items.map((item, i) => (
          <button
            key={item.name}
            {...tabs.tabProps(i)}
            className="group flex flex-col justify-center rounded-xl border border-line px-4 py-3 text-left transition-colors hover:border-lime aria-selected:border-lime aria-selected:bg-lime aria-selected:text-ink"
          >
            <span className="block text-sm font-extrabold md:text-base">{item.name}</span>
            <span className="mt-1 block text-xs leading-relaxed text-mute group-aria-selected:text-ink max-md:hidden">{item.sub}</span>
          </button>
        ))}
      </div>
      {/* 모든 내용을 같은 칸에 겹쳐 두어, 높이가 가장 긴 것에 고정됩니다 */}
      <div {...tabs.panelProps} className="grid grid-cols-1 rounded-2xl border border-line bg-panel p-4 md:p-6">
        {items.map((item, i) => (
          // 고르지 않은 내용은 자리만 차지합니다. 전환 효과는 나타나는 쪽에만 줍니다
          <div
            key={item.name}
            className={`col-start-1 row-start-1 min-w-0 self-center ${i === tabs.selected ? 'motion-safe:transition-[opacity,translate] motion-safe:duration-500' : 'invisible translate-y-4 opacity-0'}`}
          >
            {item.content(i === tabs.selected)}
          </div>
        ))}
      </div>
    </div>
  );
}

// 내용 위에 붙는 연두색 알약 목록
export const TagList = ({ tags }: { tags: string[] }) => (
  <ul className="flex flex-wrap gap-1.5">
    {tags.map((tag) => (
      <li key={tag} className="rounded-full border border-lime px-3 py-1 text-xs font-bold text-lime">{tag}</li>
    ))}
  </ul>
);

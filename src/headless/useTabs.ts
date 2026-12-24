/**
 * 탭 동작만 담당하는 headless 훅. 모양은 쓰는 쪽에서 정합니다.
 * 클릭 또는 방향키·Home·End로 고르고, 접근성 속성을 함께 돌려줍니다.
 */
import { useId, useState, type KeyboardEvent } from 'react';

export function useTabs(count: number) {
  const id = useId();
  const [selected, setSelected] = useState(0);

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const next = {
      ArrowDown: selected + 1, ArrowRight: selected + 1,
      ArrowUp: selected - 1, ArrowLeft: selected - 1,
      Home: 0, End: count - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault(); // 방향키로 페이지가 스크롤되지 않게 합니다
    const index = (next + count) % count;
    setSelected(index);
    document.getElementById(`${id}-tab-${index}`)?.focus();
  };

  return {
    selected,
    listProps: { role: 'tablist', onKeyDown },
    tabProps: (i: number) => ({
      type: 'button' as const,
      role: 'tab',
      id: `${id}-tab-${i}`,
      'aria-selected': i === selected,
      'aria-controls': `${id}-panel`,
      tabIndex: i === selected ? 0 : -1,
      onClick: () => setSelected(i),
    }),
    panelProps: { role: 'tabpanel', id: `${id}-panel`, 'aria-labelledby': `${id}-tab-${selected}` },
  };
}

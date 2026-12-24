import { useVirtualizer } from '@tanstack/react-virtual';
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { Chip, Container, Heading } from '../ui';

const STATUS = ['정상', '지연', '점검'] as const;
// 화면 시연용 가짜 데이터입니다
const ROWS = Array.from({ length: 10_000 }, (_, i) => ({
  id: i + 1,
  name: `${['결제', '로그인', '검색', '알림', '랭킹', '이벤트'][i % 6]} API`,
  status: STATUS[(i * 7) % 11 < 8 ? 0 : (i * 7) % 11 < 10 ? 1 : 2]!,
  ms: 40 + ((i * 7919) % 900),
}));

export function ServiceLab() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<(typeof STATUS)[number] | null>(null);
  const [slowFirst, setSlowFirst] = useState(false);
  const deferred = useDeferredValue(query.trim());
  const scroller = useRef<HTMLDivElement>(null);

  const rows = useMemo(() => {
    const found = ROWS.filter((r) => (!status || r.status === status) && `${r.name} #${r.id}`.includes(deferred));
    return slowFirst ? found.sort((a, b) => b.ms - a.ms) : found;
  }, [deferred, status, slowFirst]);

  const virtual = useVirtualizer({ count: rows.length, getScrollElement: () => scroller.current, estimateSize: () => 44, overscan: 8 });
  useEffect(() => virtual.scrollToOffset(0), [rows, virtual]);

  return (
    <Container>
      <Heading kicker="Service UI" title="서비스 화면은 빠르고 솔직하게.">
        가짜 데이터 [{ROWS.length.toLocaleString()}]건을 TanStack Virtual로 보이는 줄만 그립니다. 검색, 필터, 정렬을 사용해 보세요.
      </Heading>
      <div className="reveal rounded-2xl border border-line bg-panel p-3 md:p-4" style={{ '--d': 0.2 } as React.CSSProperties}>
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="이름 또는 #번호 검색"
            aria-label="서비스 검색"
            className="min-w-0 flex-1 basis-48 rounded-full border border-line bg-ink px-4 py-2 text-sm outline-none focus:border-lime"
          />
          {STATUS.map((s) => (
            <Chip key={s} active={status === s} onClick={() => setStatus(status === s ? null : s)}>{s}</Chip>
          ))}
          <Chip active={slowFirst} onClick={() => setSlowFirst(!slowFirst)}>느린 순</Chip>
        </div>
        <p className="mt-3 text-xs text-mute" role="status">
          결과 [{rows.length.toLocaleString()}]건 · DOM에는 {virtual.getVirtualItems().length}줄만 있습니다
        </p>
        <div ref={scroller} tabIndex={0} aria-label="서비스 목록" className="mt-2 h-[34svh] overflow-auto">
          <ul className="relative" style={{ height: virtual.getTotalSize() }}>
            {virtual.getVirtualItems().map((v) => {
              const r = rows[v.index]!;
              return (
                <li key={r.id} className="absolute inset-x-0 flex items-center gap-3 border-b border-line px-2 text-sm" style={{ height: v.size, top: v.start }}>
                  <span className="w-20 font-mono text-xs text-mute">[#{r.id}]</span>
                  <span className="flex-1 truncate">{r.name}</span>
                  <span className={r.status === '정상' ? 'text-lime' : r.status === '지연' ? 'text-amber-300' : 'text-mute'}>{r.status}</span>
                  <span className="w-20 text-right font-mono text-xs">[{r.ms}]ms</span>
                </li>
              );
            })}
          </ul>
          {!rows.length && <p className="py-8 text-center text-sm text-mute">조건에 맞는 항목이 없습니다.</p>}
        </div>
      </div>
    </Container>
  );
}

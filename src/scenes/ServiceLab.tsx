// 서비스 UI 데모: 검색·필터·정렬 + 보이는 줄만 그리는 가상 스크롤
import site from '../content/site.json';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import demos from '../content/demos.json';
import { Chip, Container, Heading } from '../ui';
import { fill } from '../ui/text';

const text = demos.service;
type Status = keyof typeof text.status;
const STATUS: Status[] = ['ok', 'slow', 'check'];
const STATUS_COLOR: Record<Status, string> = { ok: 'text-lime', slow: 'text-amber-300', check: 'text-mute' };
// 화면 시연용 가짜 데이터입니다
const ROWS = Array.from({ length: 10_000 }, (_, i) => ({
  id: i + 1,
  name: `${text.names[i % text.names.length]} ${text.nameSuffix}`,
  status: STATUS[(i * 7) % 11 < 8 ? 0 : (i * 7) % 11 < 10 ? 1 : 2]!,
  ms: 40 + ((i * 7919) % 900),
}));

export function ServiceLab() {
  // 검색어, 상태 필터, 정렬. deferred는 타이핑이 끊기지 않게 검색을 뒤로 미룹니다
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<Status | null>(null);
  const [slowFirst, setSlowFirst] = useState(false);
  const deferred = useDeferredValue(query.trim());
  const scroller = useRef<HTMLDivElement>(null);

  // 조건에 맞는 줄만 추립니다
  const rows = useMemo(() => {
    const found = ROWS.filter((r) => (!status || r.status === status) && `${r.name} #${r.id}`.includes(deferred));
    return slowFirst ? found.sort((a, b) => b.ms - a.ms) : found;
  }, [deferred, status, slowFirst]);

  // TanStack Virtual: 화면에 보이는 줄의 위치만 계산
  const virtual = useVirtualizer({ count: rows.length, getScrollElement: () => scroller.current, estimateSize: () => 44, overscan: 8 });
  useEffect(() => virtual.scrollToOffset(0), [rows, virtual]);

  return (
    <Container>
      <Heading kicker={text.kicker} title={text.title}>
        {fill(text.description, { count: ROWS.length.toLocaleString() })}
      </Heading>
      <div className="reveal rounded-2xl border border-line bg-panel p-3 md:p-4" style={{ '--d': 0.2 } as React.CSSProperties}>
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={text.searchPlaceholder}
            aria-label={site.a11y.serviceSearch}
            className="min-w-0 flex-1 basis-48 rounded-full border border-line bg-ink px-4 py-2 text-sm outline-none focus:border-lime"
          />
          {STATUS.map((s) => (
            <Chip key={s} active={status === s} onClick={() => setStatus(status === s ? null : s)}>{text.status[s]}</Chip>
          ))}
          <Chip active={slowFirst} onClick={() => setSlowFirst(!slowFirst)}>{text.slowFirst}</Chip>
        </div>
        <p className="mt-3 text-xs text-mute" role="status">
          {fill(text.result, { count: rows.length.toLocaleString(), dom: virtual.getVirtualItems().length })}
        </p>
        <div ref={scroller} tabIndex={0} aria-label={site.a11y.serviceList} className="mt-2 h-[34svh] overflow-auto">
          <ul className="relative" style={{ height: virtual.getTotalSize() }}>
            {virtual.getVirtualItems().map((v) => {
              const r = rows[v.index]!;
              return (
                <li key={r.id} className="absolute inset-x-0 flex items-center gap-3 border-b border-line px-2 text-sm" style={{ height: v.size, top: v.start }}>
                  <span className="w-20 font-mono text-xs text-mute">[#{r.id}]</span>
                  <span className="flex-1 truncate">{r.name}</span>
                  <span className={STATUS_COLOR[r.status]}>{text.status[r.status]}</span>
                  <span className="w-20 text-right font-mono text-xs">[{r.ms}]ms</span>
                </li>
              );
            })}
          </ul>
          {!rows.length && <p className="py-8 text-center text-sm text-mute">{text.empty}</p>}
        </div>
      </div>
    </Container>
  );
}

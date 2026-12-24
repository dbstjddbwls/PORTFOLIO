// V-Hub 소개: 기능 카드, 요청 흐름, "자세히 보기" 링크
import { Link } from '@tanstack/react-router';
import site from '../content/site.json';
import vhub from '../content/vhub.json';
import works from '../content/works.json';
import { Container, Heading, LinkButton } from '../ui';

export function VHub() {
  return (
    <Container>
      <Heading kicker={vhub.kicker} title={vhub.title}>
        {vhub.description}
      </Heading>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {vhub.features.map((f, i) => (
          <li key={f.name} className="reveal rounded-2xl border border-line bg-panel p-4" style={{ '--d': 0.1 + i * 0.05 } as React.CSSProperties}>
            <h3 className="font-bold">{f.name}</h3>
            <p className="mt-1 text-xs leading-relaxed text-mute">{f.body}</p>
          </li>
        ))}
      </ul>
      {/* 요청 흐름 화살표 */}
      <ol aria-label={site.a11y.requestFlow} className="mt-6 flex flex-wrap items-center gap-2 text-xs font-bold">
        {vhub.flow.map((node, i) => (
          <li key={node} className="reveal flex items-center gap-2" style={{ '--d': 0.4 + i * 0.07 } as React.CSSProperties}>
            {i > 0 && <span className="text-lime">→</span>}
            <span className="rounded-lg border border-line px-3 py-2">{node}</span>
          </li>
        ))}
      </ol>
      <h3 className="mt-8 mb-3 text-sm font-bold text-mute">{vhub.more}</h3>
      {/* 누르면 /work/:id 팝업이 열립니다 */}
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {works.map((w) => (
          <Link key={w.id} to="/work/$id" params={{ id: w.id }} resetScroll={false} className="group rounded-2xl border border-line p-4 transition-colors hover:border-lime">
            <b className="text-sm group-hover:text-lime">{w.title} ↗</b>
            <span className="mt-1 block text-xs leading-relaxed text-mute max-sm:hidden">{w.summary}</span>
          </Link>
        ))}
      </div>
      <LinkButton primary href={site.profile.vhub} className="mt-6 w-fit">{vhub.visit}</LinkButton>
    </Container>
  );
}

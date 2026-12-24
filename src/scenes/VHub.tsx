// V-Hub 소개: 사용하는 기술 카드. 누르면 /work/:id 팝업이 열립니다
import { Link } from '@tanstack/react-router';
import site from '../content/site.json';
import vhub from '../content/vhub.json';
import works from '../content/works.json';
import { Container, Heading, LinkButton } from '../ui';

export function VHub() {
  return (
    <Container className="!py-16">
      <Heading kicker={vhub.kicker} title={vhub.title}>
        {vhub.description}
      </Heading>
      <h3 className="mb-3 text-sm font-bold">
        {vhub.techTitle} <span className="ml-2 text-xs font-normal text-mute">{vhub.techHint}</span>
      </h3>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {works.map((w, i) => (
          <li key={w.id} className="reveal" style={{ '--d': 0.1 + i * 0.05 } as React.CSSProperties}>
            <Link to="/work/$id" params={{ id: w.id }} resetScroll={false} className="group block h-full rounded-2xl border border-line bg-panel p-4 transition-colors hover:border-lime">
              <b className="text-sm text-lime">{w.title} ↗</b>
              <span className="mt-2 block text-xs leading-relaxed text-mute group-hover:text-fg">{w.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
      <LinkButton primary href={site.profile.vhub} className="mt-6 w-fit">{vhub.visit}</LinkButton>
    </Container>
  );
}

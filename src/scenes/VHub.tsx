import { Link } from '@tanstack/react-router';
import { PROFILE, VHUB_FEATURES, WORKS } from '../data/profile';
import { Container, Heading, LinkButton } from '../ui';

const FLOW = ['브라우저', 'Workers 정적 자산 (Next.js)', 'Workers API (Hono)', 'D1 · R2', '치지직 · YouTube · Claude'];

export function VHub() {
  return (
    <Container>
      <Heading kicker="Running Service · V-Hub" title={<>지금 직접 <span className="text-lime">운영</span>하고 있습니다.</>}>
        V-Hub는 버튜버 위키형 DB 서비스입니다. Next.js 16, TypeScript, Cloudflare Workers, D1, Hono로 프론트엔드부터 API, DB, 어드민, 인프라까지 혼자 만들고 있습니다.
      </Heading>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {VHUB_FEATURES.map((f, i) => (
          <li key={f.name} className="reveal rounded-2xl border border-line bg-panel p-4" style={{ '--d': 0.1 + i * 0.05 } as React.CSSProperties}>
            <h3 className="font-bold">{f.name}</h3>
            <p className="mt-1 text-xs leading-relaxed text-mute">{f.body}</p>
          </li>
        ))}
      </ul>
      <ol aria-label="요청 흐름" className="mt-6 flex flex-wrap items-center gap-2 text-xs font-bold">
        {FLOW.map((node, i) => (
          <li key={node} className="reveal flex items-center gap-2" style={{ '--d': 0.4 + i * 0.07 } as React.CSSProperties}>
            {i > 0 && <span className="text-lime">→</span>}
            <span className="rounded-lg border border-line px-3 py-2">{node}</span>
          </li>
        ))}
      </ol>
      <h3 className="mt-8 mb-3 text-sm font-bold text-mute">자세히 보기</h3>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {WORKS.map((w) => (
          <Link key={w.id} to="/work/$id" params={{ id: w.id }} resetScroll={false} className="group rounded-2xl border border-line p-4 transition-colors hover:border-lime">
            <b className="text-sm group-hover:text-lime">{w.title} ↗</b>
            <span className="mt-1 block text-xs leading-relaxed text-mute max-sm:hidden">{w.summary}</span>
          </Link>
        ))}
      </div>
      <LinkButton primary href={PROFILE.vhub} className="mt-6 w-fit">v-hub.co.kr 방문하기</LinkButton>
    </Container>
  );
}

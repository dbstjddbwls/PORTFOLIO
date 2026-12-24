// 로컬 서버 (배포에는 쓰지 않습니다)
import index from './src/index.html';

// `bun run dev`: HMR 개발 서버 / `bun run preview`: dist/ 정적 결과 확인
const dist = process.argv.includes('--dist');
const port = Number(process.env.PORT ?? 3100);

const server = Bun.serve({
  port,
  development: !dist && { hmr: true },
  routes: dist
    ? undefined
    : {
        '/fonts/*': (req) => file(`public${new URL(req.url).pathname}`),
        '/favicon.svg': () => file('public/favicon.svg'),
        '/*': index,
      },
  // routes에 없는 주소: dist 파일이 있으면 주고, 없으면 index.html(CSR)
  async fetch(req) {
    const path = new URL(req.url).pathname;
    const asset = Bun.file(`dist${path}`);
    if (path !== '/' && !path.includes('..') && (await asset.exists())) return new Response(asset);
    return new Response(Bun.file('dist/index.html'));
  },
});

// public 폴더의 파일 하나를 응답
async function file(path: string) {
  const f = Bun.file(path);
  return !path.includes('..') && (await f.exists()) ? new Response(f) : new Response(null, { status: 404 });
}

console.log(`http://localhost:${server.port}`);

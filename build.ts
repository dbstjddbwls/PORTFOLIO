// 배포용 빌드: src/ → dist/
import { cp, rm } from 'node:fs/promises';
import tailwind from 'bun-plugin-tailwind';
import site from './src/content/site.json';

// 이전 결과 삭제
await rm('dist', { recursive: true, force: true });

// 번들·압축 (Tailwind 포함)
const result = await Bun.build({
  entrypoints: ['src/index.html'],
  outdir: 'dist',
  plugins: [tailwind],
  minify: true,
  splitting: true,
  publicPath: '/', // /work/... 같은 하위 주소에서도 자산을 찾도록 절대 경로를 씁니다
  define: { 'process.env.NODE_ENV': '"production"' },
});

if (!result.success) {
  console.error(result.logs);
  process.exit(1);
}
// 폰트·아이콘 복사
await cp('public', 'dist', { recursive: true });

// site.json의 제목·설명을 HTML에 넣습니다
const html = await new HTMLRewriter()
  .on('title', { element: (el) => void el.setInnerContent(site.meta.title) })
  .on('meta[name="description"]', { element: (el) => void el.setAttribute('content', site.meta.description) })
  .transform(new Response(Bun.file('dist/index.html')))
  .text();
await Bun.write('dist/index.html', html);
for (const out of result.outputs) console.log(`${(out.size / 1024).toFixed(1).padStart(8)} KB  ${out.path}`);

import { cp, rm } from 'node:fs/promises';
import tailwind from 'bun-plugin-tailwind';

await rm('dist', { recursive: true, force: true });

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
await cp('public', 'dist', { recursive: true });
for (const out of result.outputs) console.log(`${(out.size / 1024).toFixed(1).padStart(8)} KB  ${out.path}`);

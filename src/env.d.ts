// TypeScript가 .html import(serve.ts)를 이해하도록 알려주는 선언
declare module '*.html' {
  const html: import('bun').HTMLBundle;
  export default html;
}

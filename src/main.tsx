// 앱의 시작점: 폰트를 붙이고 라우터를 화면에 그립니다
import { RouterProvider } from '@tanstack/react-router';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import site from './content/site.json';
import { router } from './router';

// 폰트 CSS는 public/에 있어 번들러를 거치지 않도록 여기서 붙입니다 (V-Hub에서 가져온 Noto Sans KR 서브셋)
const fonts = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: '/fonts/fonts.css' });
document.head.append(fonts);
document.title = site.meta.title;

// #root에 React를 연결. 개발 중 새로고침(HMR) 때는 기존 root를 다시 씁니다
const container = document.getElementById('root')!;
const app = (
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);

if (import.meta.hot) {
  // Bun은 import.meta.hot.data를 ?. 없이 직접 써야 합니다
  (import.meta.hot.data.root ??= createRoot(container)).render(app);
} else {
  createRoot(container).render(app); // 배포 빌드
}

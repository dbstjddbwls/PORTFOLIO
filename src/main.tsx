import { RouterProvider } from '@tanstack/react-router';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { router } from './router';

// 폰트 CSS는 public/에 있어 번들러를 거치지 않도록 여기서 붙입니다 (V-Hub에서 가져온 Noto Sans KR 서브셋)
const fonts = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: '/fonts/fonts.css' });
document.head.append(fonts);

const container = document.getElementById('root')!;
const root = (import.meta.hot?.data.root as ReturnType<typeof createRoot>) ?? createRoot(container);
if (import.meta.hot) import.meta.hot.data.root = root;
root.render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);

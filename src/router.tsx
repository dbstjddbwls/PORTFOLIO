// 주소(URL) 정의: "/" 는 본 화면, "/work/:id" 는 그 위에 뜨는 팝업
import { createRootRoute, createRoute, createRouter } from '@tanstack/react-router';
import { App } from './App';
import { WorkDialog } from './WorkDialog';

// 스테이지는 루트에 계속 떠 있고, 하위 주소는 그 위에 겹쳐 열립니다(화면이 끊기지 않습니다).
const root = createRootRoute({ component: App, notFoundComponent: () => null });
const index = createRoute({ getParentRoute: () => root, path: '/' });
const work = createRoute({ getParentRoute: () => root, path: '/work/$id', component: WorkDialog });

export const router = createRouter({ routeTree: root.addChildren([index, work]) });

// Link의 to="..." 주소를 타입으로 검사하기 위한 등록
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

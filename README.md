# 김윤성 포트폴리오

React · TanStack(Router, Virtual) · Bun · Tailwind CSS v4로 만든 CSR 원페이지 포트폴리오입니다. 3D와 Canvas는 라이브러리 없이 직접 구현했습니다.

```bash
bun install
bun run dev        # http://localhost:3100 (HMR)
bun run typecheck
bun run build      # dist/
bun run preview    # 빌드 결과 확인
```

배포(Cloudflare Workers 정적 자산): `bun run build && bunx wrangler deploy` — 도메인은 대시보드에서 연결합니다.

## 구조

| 경로 | 내용 |
|---|---|
| `src/data/` | 화면에 나오는 모든 문구와 챗봇 답변. **내용 수정은 여기서 합니다** |
| `src/headless/` | 스크롤 스테이지, 다이얼로그, 챗, 캔버스 루프 (스타일 없는 로직) |
| `src/scenes/` | 장면별 화면. 순서와 스크롤 길이(`dwell`)는 `src/App.tsx`의 `SCENES` |
| `src/canvas/` | WebGL 점구름 |
| `public/fonts/` | Vtuber-Finder에서 가져온 Noto Sans KR 서브셋 |

- 임의로 정한 수치는 `[ ]`로 표시합니다.
- `data/`(이력서 원본)는 전화번호가 있어 저장소에 올리지 않습니다.

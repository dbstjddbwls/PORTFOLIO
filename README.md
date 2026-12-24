# 김윤성 포트폴리오

React · TanStack Router · Bun · Tailwind CSS v4로 만든 CSR 원페이지 포트폴리오입니다. 3D와 Canvas는 라이브러리 없이 구현했습니다.

```bash
bun install
bun run dev        # http://localhost:3100 (HMR)
bun run typecheck
bun run build      # dist/
bun run preview    # 빌드 결과 확인
```

배포(Cloudflare Workers 정적 자산): `bun run build && bunx wrangler deploy` — 도메인은 대시보드에서 연결합니다.

## 문구 수정

| 파일 (`src/content/`) | 내용 |
|---|---|
| `site.json` | 페이지 제목·설명, 이름·이메일·링크, 메뉴 이름 |
| `hero.json` | 첫 화면. `steps` 세 개(제목·설명)는 5초마다 구 → 라인 차트 → 네트워크 순서로 바뀝니다 |
| `about.json` | 소개, 업무 방식 |
| `skills.json` | 기술 분야별 기술 목록과 작업. `items`의 `tag`는 V-Hub 작업에만 붙입니다 |
| `demos.json` | Canvas 2D 예제 5종, 3D 데모 |
| `chatbot.json` | 챗봇 인사말, 추천 질문, 키워드별 답변 |
| `problem.json` | 문제 해결 방식 4단계(`principle`), 단계별 예시(`example`), 지표 |
| `career.json` | 회사별 경력 |
| `vhub.json` / `works.json` | V-Hub 소개 / 기술 카드와 팝업 (`works.json` 순서대로 카드가 놓입니다) |
| `contact.json` | 연락 화면 |

- `*강조*`는 연두색, `\n`은 줄바꿈입니다 (장면의 큰 제목과 그 아래 설명에서 동작합니다).
- `{count}`, `{email}` 같은 `{ }`는 값이 자동으로 들어가는 자리이므로 이름을 바꾸지 마세요.
- 같은 사실(기술 목록, 경력, 수치)이 `chatbot.json` 답변에도 적혀 있으니 함께 고치세요.

## 구조

| 경로 | 내용 |
|---|---|
| `src/content/*.json` | 화면에 나오는 문구. **내용 수정은 여기서 합니다** |
| `src/headless/` | 스크롤 스테이지, 다이얼로그, 챗, 캔버스 루프 (스타일 없는 로직) |
| `src/scenes/` | 장면별 화면. 순서와 스크롤 길이(`dwell`)는 `src/App.tsx`의 `SCENES` |
| `src/canvas/` | WebGL 점구름 |
| `src/scenes/canvas/` | Canvas 2D 예제 (도면, 차트, 좌석, 서명, 이미지) |
| `public/fonts/` | Vtuber-Finder에서 가져온 Noto Sans KR 서브셋 |

- 임의로 정한 수치는 `[ ]`로 표시합니다.
- `data/`(이력서 원본)는 전화번호가 있어 저장소에 올리지 않습니다.

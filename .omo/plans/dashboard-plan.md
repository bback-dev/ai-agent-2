# 에이전트 운영 대시보드 구현 계획

## TL;DR

> **목표**: Node.js + React 기반 에이전트 운영 대시보드 구현  
> **백엔드**: Node.js + Express (REST API, 포트 3001)  
> **프론트엔드**: React + Vite (SPA, 포트 5173)  
> **데이터**: 순수 In-Memory JS (Map/Array) — 의존성 없이 즉시 시작  
> **에이전트 상태 연결**: 파일 기반 상태 공유 — `.omo/runtime/agent-states.json` → `fs.watch` → SSE  
> **디자인**: `anthropics/skills` frontend-design 스킬 적용 — Industrial/Utilitarian 다크 테마
>
> **Deliverables**:
> - 에이전트 카드 화면 (이름, 역할, 상태, 마지막 실행 시각)
> - 작업 상태 목록 화면 (Task ID, 요약, 상태, 배정 에이전트)
> - 로그/메모 패널 화면 (실행 로그 + 메모 추가/보기)
> - 모델 사용 전략 체크리스트 화면 (위원회형, 리더형 등 선택)
> - 메인 대시보드 요약 화면
>
> **보강 항목**: SSE 실시간 갱신, 에러 알림 배너, 에이전트 상세 페이지  
> **Estimated Effort**: Large (21 Tasks + 3 보강)  
> **Parallel Execution**: YES — 5 Waves

---

## Context

### 기술 스택

| 영역 | 기술 |
|------|------|
| 백엔드 런타임 | Node.js 20+ |
| 백엔드 프레임워크 | Express 4.x |
| 프론트엔드 번들러 | Vite 5.x |
| 프론트엔드 라이브러리 | React 18 |
| 상태 관리 | React 내장 (useState, useContext) |
| HTTP 클라이언트 | fetch API (브라우저 내장) |
| 데이터 저장 | 순수 JS Map/Array (In-Memory) |
| 테스트 (백엔드) | Vitest + Supertest |
| 테스트 (프론트엔드) | Vitest + React Testing Library |
| 패키지 관리 | npm (workspace 구조 또는 분리 폴더) |

### 프로젝트 구조

```
dashboard/
├── server/                  # Express REST API
│   ├── store/               # In-Memory 데이터 저장소
│   │   ├── agents.js
│   │   ├── tasks.js
│   │   ├── logs.js
│   │   ├── memos.js
│   │   └── strategies.js
│   ├── routes/              # Express 라우터
│   │   ├── agents.js
│   │   ├── tasks.js
│   │   ├── logs.js
│   │   ├── memos.js
│   │   ├── strategies.js
│   │   └── dashboard.js
│   ├── middleware/          # 공통 미들웨어
│   │   └── errorHandler.js
│   └── index.js             # 서버 진입점
└── client/                  # React + Vite SPA
    ├── src/
    │   ├── api/             # fetch 래퍼 (서버 호출)
    │   ├── components/      # 재사용 UI 컴포넌트
    │   ├── pages/           # 페이지 컴포넌트
    │   ├── hooks/           # 커스텀 훅
    │   ├── styles/          # CSS 변수, 테마, 글로벌
    │   └── App.jsx
    └── vite.config.js       # proxy: /api → localhost:3001
```

### 아키텍처 흐름

```
로컬 에이전트 실행 (opencode subagent)
        ↓ Edit 도구로 상태 기록
.omo/runtime/agent-states.json
        ↓ fs.watch() 감지
Express (3001) In-Memory Store 갱신
        ↓ SSE push (text/event-stream)
React (5173) EventSource → 화면 자동 갱신
```

### 에이전트 상태 파일 프로토콜

파일 경로: `.omo/runtime/agent-states.json`

```json
{
  "updatedAt": "2026-05-21T10:00:00Z",
  "agents": [
    {
      "id": "orchestrator",
      "name": "오케스트레이터",
      "role": "orchestrator",
      "status": "RUNNING",
      "currentTask": "Task 012 실행 중",
      "lastRunAt": "2026-05-21T10:00:00Z"
    }
  ]
}
```

**상태값**: `IDLE` | `RUNNING` | `ERROR`  
**업데이트 주체**: 각 에이전트가 작업 시작/완료/오류 시 직접 이 파일을 Edit  
**읽기 주체**: Express가 `fs.watch()`로 변화 감지 → In-Memory Store 갱신 → SSE push

### 디자인 방향 (frontend-design 스킬 적용)

**Aesthetic**: `Industrial / Utilitarian Dark` — 에이전트 운영 시스템의 기술적 특성을 시각화

- **배경**: 짙은 slate (`#0a0e1a`) + 미세한 grid 패턴 오버레이
- **Typography**: `JetBrains Mono` (데이터·상태) + `Syne` (헤딩) — Inter/Arial 금지
- **컬러**: 네온 사이언(`#00d4ff`) 단일 포인트 컬러, 상태별 색상(초록/노랑/빨강/회색)
- **카드**: 날카로운 모서리, `1px solid rgba(255,255,255,0.08)` 테두리, 배경 반투명
- **모션**: 카드 로드 시 staggered fade-in, 상태 배지 pulse 애니메이션(RUNNING), CSS-only
- **레이아웃**: 비대칭 그리드, 넓은 네거티브 스페이스 OR 정보 밀도 높은 compressed 뷰
- **금지**: 보라/흰 그라디언트, 둥근 버블 카드, 시스템 기본 폰트, 일반적인 SaaS 레이아웃

### 선택한 보강 항목

1. **SSE 실시간 갱신**: `EventSource` + Express `text/event-stream` — 에이전트 상태 push
2. **에러 알림 배너**: ERROR 에이전트 감지 시 전역 배너 (React Context로 관리)
3. **에이전트 상세 페이지**: `/agents/:id` 드릴다운 — Task·로그 통합 뷰

---

## Execution Strategy

### Parallel Execution Waves

```
Wave 1 (즉시 시작 — 기반):
├── Task 001: 프로젝트 초기 설정 (server/ + client/ 구조)
├── Task 002: 디자인 시스템 토큰 + 글로벌 CSS (001 완료 후)
└── Task 019: 에이전트 상태 파일 프로토콜 정의 (.omo/runtime/ 구조 + 스키마)

Wave 2 (001, 019 완료 후 — 데이터 레이어 병렬):
├── Task 003: agents 스토어 + 라우터 (파일 기반 로드 포함)
├── Task 004: tasks 스토어 + 라우터
├── Task 005: logs + memos 스토어 + 라우터
└── Task 006: strategies 스토어 + 라우터

Wave 3 (Wave 2 완료 후 — API 보완 + 공통 컴포넌트 병렬):
├── Task 007: dashboard 요약 API + 에러 핸들러
├── Task 008: SSE 엔드포인트 (fs.watch → 에이전트 상태 스트림)
├── Task 020: .opencode/agents/*.md 상태 갱신 지시 추가 (에이전트 운영자)
├── Task 009: 공통 레이아웃 + 네비게이션 컴포넌트 (React)
├── Task 010: API 클라이언트 모듈 (fetch 래퍼)
└── Task 011: 상태 배지 + 공통 카드 컴포넌트

Wave 4 (Wave 3 완료 후 — 페이지 병렬):
├── Task 012: 에이전트 카드 페이지
├── Task 013: 작업 상태 목록 페이지
├── Task 014: 로그/메모 패널 페이지
└── Task 015: 모델 전략 체크리스트 페이지

Wave 4B (보강 — Wave 3 완료 후 병렬):
├── Task B1: SSE 클라이언트 연동 (useEventSource 훅)
├── Task B2: 에러 알림 배너 (ErrorContext)
└── Task B3: 에이전트 상세 페이지 (/agents/:id)

Wave 5 (Wave 4 완료 후 — 통합):
├── Task 016: 메인 대시보드 요약 화면
├── Task 017: 백엔드 API 테스트 (Vitest + Supertest)
└── Task 018: 전체 연동 확인 + 더미 데이터 보강

FINAL (Wave 5 완료):
└── 5개 화면 브라우저 탐색 + npm test 통과 확인
```

---

## TODOs

---

- [x] 001. 프로젝트 초기 설정

  **담당**: 아키텍트  
  **예상 시간**: 15분  
  **선행 Task**: 없음

  **해야 할 일**:
  - `server/` 폴더 생성, `npm init -y`, Express + cors + uuid 설치
  - `server/index.js` 작성: Express 앱, CORS, JSON 파싱, 포트 3001
  - `client/` 폴더에 Vite + React 프로젝트 생성: `npm create vite@latest client -- --template react`
  - `client/vite.config.js`에 proxy 설정: `/api` → `http://localhost:3001`
  - `server/package.json`에 `"dev": "node --watch index.js"` 스크립트 추가

  **완료 기준**:  
  `node server/index.js` 실행 시 포트 3001 기동, `npm run dev` (client) 실행 시 포트 5173 기동

---

- [x] 002. 디자인 시스템 토큰 + 글로벌 CSS

  **담당**: 프론트엔드개발자  
  **예상 시간**: 15분  
  **선행 Task**: 001

  **⚠️ frontend-design 스킬 적용 필수**:  
  Generic AI 미적 감각(보라/흰 그라디언트, Inter 폰트, 둥근 카드)은 절대 사용하지 말 것.  
  Industrial/Utilitarian Dark 테마로 확실한 미적 방향을 잡을 것.

  **해야 할 일**:
  - `client/src/styles/tokens.css` 작성 — CSS 변수 정의:
    ```css
    --bg-base: #0a0e1a;
    --bg-surface: #111827;
    --bg-overlay: rgba(255,255,255,0.03);
    --accent: #00d4ff;
    --text-primary: #e2e8f0;
    --text-muted: #64748b;
    --border: rgba(255,255,255,0.08);
    --status-idle: #475569;
    --status-running: #22c55e;
    --status-error: #ef4444;
    --status-pending: #eab308;
    --status-done: #22c55e;
    --status-failed: #ef4444;
    --font-display: 'Syne', sans-serif;
    --font-mono: 'JetBrains Mono', monospace;
    ```
  - `client/src/styles/global.css` 작성: `body` 배경, `grid-pattern` 오버레이, reset
  - Google Fonts import: Syne (700, 800) + JetBrains Mono (400, 500)
  - `App.jsx`에 global CSS import

  **완료 기준**:  
  브라우저에서 `#0a0e1a` 배경 + JetBrains Mono 폰트 적용 확인

---

- [x] 003. agents 스토어 + 라우터 (파일 기반 로드)

  **담당**: 서버개발자  
  **예상 시간**: 15분  
  **선행 Task**: 001, 019

  **해야 할 일**:
  - `server/store/agents.js`: `Map` 기반 In-Memory 스토어 작성
    - **초기 로드**: 서버 시작 시 `.omo/runtime/agent-states.json` 읽어 스토어 채우기
      ```js
      const raw = JSON.parse(fs.readFileSync(STATE_FILE_PATH, 'utf8'));
      raw.agents.forEach(a => agentsMap.set(a.id, a));
      ```
    - 파일 없을 경우 내장 더미 데이터로 폴백
  - `server/routes/agents.js`: Express Router
    - `GET /api/agents` → 전체 목록
    - `GET /api/agents/:id` → 단건
    - `PATCH /api/agents/:id/status` → `{ status }` body로 상태 변경
  - `server/index.js`에 라우터 등록

  **완료 기준**:  
  `.omo/runtime/agent-states.json` 파일 있을 때 `GET /api/agents` → 파일 데이터 반환  
  파일 없을 때 → 더미 데이터 반환 (서버 크래시 없음)

---

- [x] 004. tasks 스토어 + 라우터

  **담당**: 서버개발자  
  **예상 시간**: 15분  
  **선행 Task**: 001

  **해야 할 일**:
  - `server/store/tasks.js`: `Map` 기반 스토어 + 더미 데이터 5개  
    필드: `{ id, summary, status('PENDING'|'IN_PROGRESS'|'DONE'|'FAILED'), assignedAgentId }`
  - `server/routes/tasks.js`: Express Router
    - `GET /api/tasks` → 전체 / `?agentId=` 필터 지원
    - `GET /api/tasks/:id` → 단건
    - `PATCH /api/tasks/:id/status` → 상태 변경
  - `server/index.js`에 라우터 등록

  **완료 기준**:  
  `curl "http://localhost:3001/api/tasks?agentId=xxx"` → 필터된 Task 반환

---

- [x] 005. logs + memos 스토어 + 라우터

  **담당**: 서버개발자  
  **예상 시간**: 15분  
  **선행 Task**: 001

  **해야 할 일**:
  - `server/store/logs.js`: 더미 로그 6개 — `{ id, agentId, message, createdAt }`
  - `server/store/memos.js`: 더미 메모 2개 — `{ id, content, createdAt }`
  - `server/routes/logs.js`:
    - `GET /api/logs` → 전체 / `?agentId=` 필터
    - `GET /api/logs/latest` → 가장 최근 1건 (메인 화면용)
  - `server/routes/memos.js`:
    - `GET /api/memos` → 전체
    - `POST /api/memos` → `{ content }` 저장, 빈 content 시 400 반환

  **완료 기준**:  
  `POST /api/memos` 빈 content → 400, 정상 content → 201 + 저장된 memo 반환

---

- [x] 006. strategies 스토어 + 라우터

  **담당**: 서버개발자  
  **예상 시간**: 10분  
  **선행 Task**: 001

  **해야 할 일**:
  - `server/store/strategies.js`: 전략 4개 — `{ id, name, description, selected }`  
    초기값: 위원회형(selected:true), 리더형, 단독형, 투표형
  - `server/routes/strategies.js`:
    - `GET /api/strategies` → 전체 목록
    - `POST /api/strategies/:id/select` → 선택 (기존 전부 false → 해당만 true)

  **완료 기준**:  
  전략 선택 API 호출 후 `GET /api/strategies`에서 1개만 `selected:true`

---

- [x] 007. dashboard 요약 API + 에러 핸들러

  **담당**: 서버개발자  
  **예상 시간**: 10분  
  **선행 Task**: 003, 004, 005, 006

  **해야 할 일**:
  - `server/routes/dashboard.js`:
    - `GET /api/dashboard/summary` → `{ agentCount, inProgressCount, latestLog, selectedStrategy, hasError }`
    - 각 스토어에서 집계
  - `server/middleware/errorHandler.js`: 전역 에러 미들웨어 — `{ error: message }` JSON 응답
  - `server/index.js`에 두 항목 등록

  **완료 기준**:  
  `GET /api/dashboard/summary` → 모든 필드 포함한 JSON 반환

---

- [x] 008. SSE 엔드포인트 (fs.watch → 에이전트 상태 스트림)

  **담당**: 서버개발자  
  **예상 시간**: 15분  
  **선행 Task**: 003

  **해야 할 일**:
  - `server/store/agents.js`에 `fs.watch()` 리스너 추가:
    ```js
    fs.watch(STATE_FILE_PATH, (eventType) => {
      if (eventType === 'change') {
        const raw = JSON.parse(fs.readFileSync(STATE_FILE_PATH, 'utf8'));
        raw.agents.forEach(a => agentsMap.set(a.id, a));
        notifySubscribers(); // SSE clients에게 push
      }
    });
    ```
  - `server/routes/agents.js`에 SSE 엔드포인트 추가:
    - `GET /api/agents/stream` → `Content-Type: text/event-stream`
    - 연결 시 현재 상태 즉시 전송 (초기 스냅샷)
    - 파일 변경 감지 시 갱신된 agents push
    - **폴백**: 파일 변경 없어도 30초마다 heartbeat (`data: keep-alive\n\n`)
    - 클라이언트 disconnect 시 subscriber 제거
  - SSE 응답 헤더: `Cache-Control: no-cache`, `Connection: keep-alive`

  **완료 기준**:  
  1. `curl -N http://localhost:3001/api/agents/stream` → 연결 후 초기 스냅샷 수신  
  2. `.omo/runtime/agent-states.json` 수동 편집 시 → 즉시 새 데이터 push

---

- [x] 009. 공통 레이아웃 + 네비게이션 컴포넌트

  **담당**: 프론트엔드개발자  
  **예상 시간**: 15분  
  **선행 Task**: 002

  **⚠️ frontend-design 스킬 적용**:  
  네비게이션은 일반적인 사이드바/탑바가 아닌, 이 대시보드만의 특징적인 형태를 고려할 것.

  **해야 할 일**:
  - `client/src/components/Layout.jsx`: 공통 레이아웃 래퍼
  - `client/src/components/NavBar.jsx`: 좌측 또는 상단 네비게이션  
    — 링크: 대시보드·에이전트·작업·로그/메모·전략  
    — 활성 링크 강조 (`--accent` 색상)  
    — 에러 배너 슬롯 포함 (props로 `hasError` 수신)
  - `client/src/App.jsx`: React Router 설정 (react-router-dom 설치 필요)  
    — 라우트: `/`, `/agents`, `/tasks`, `/logs`, `/strategies`

  **완료 기준**:  
  React Router로 5개 경로 이동 동작, 활성 링크 강조 표시

---

- [x] 010. API 클라이언트 모듈

  **담당**: 서버개발자  
  **예상 시간**: 10분  
  **선행 Task**: 001

  **해야 할 일**:
  - `client/src/api/client.js`: 기본 fetch 래퍼 — `baseURL='/api'`, 에러 시 throw
  - `client/src/api/agents.js`: `getAgents()`, `getAgent(id)`, `updateAgentStatus(id, status)`
  - `client/src/api/tasks.js`: `getTasks(agentId?)`, `updateTaskStatus(id, status)`
  - `client/src/api/logs.js`: `getLogs(agentId?)`, `getLatestLog()`
  - `client/src/api/memos.js`: `getMemos()`, `addMemo(content)`
  - `client/src/api/strategies.js`: `getStrategies()`, `selectStrategy(id)`
  - `client/src/api/dashboard.js`: `getDashboardSummary()`

  **완료 기준**:  
  각 모듈 import 후 함수 호출 시 `/api/*` 경로로 fetch 요청 발생

---

- [x] 011. 상태 배지 + 공통 카드 컴포넌트

  **담당**: 프론트엔드개발자  
  **예상 시간**: 15분  
  **선행 Task**: 002

  **⚠️ frontend-design 스킬 적용**:  
  상태 배지는 단순 색상 dot이 아닌, 이 시스템에 어울리는 특징적 형태로 디자인할 것.  
  RUNNING 상태 배지는 pulse 애니메이션(CSS `@keyframes`) 적용.

  **해야 할 일**:
  - `client/src/components/StatusBadge.jsx`: status → 색상/텍스트 매핑
    - `IDLE`: `--status-idle` / `RUNNING`: `--status-running` + pulse  
    - `ERROR`: `--status-error` / `PENDING`: `--status-pending`  
    - `IN_PROGRESS`: `--accent` / `DONE`: `--status-done` / `FAILED`: `--status-failed`
  - `client/src/components/Card.jsx`: 기본 카드 컨테이너 (배경, 테두리, 패딩 토큰 적용)
  - CSS 애니메이션: RUNNING pulse `box-shadow` 또는 `opacity` keyframes

  **완료 기준**:  
  Storybook 없이 임시 페이지에서 각 상태 배지 시각 확인, pulse 애니메이션 동작

---

- [x] 012. 에이전트 카드 페이지

  **담당**: 프론트엔드개발자  
  **예상 시간**: 20분  
  **선행 Task**: 009, 010, 011

  **⚠️ frontend-design 스킬 적용**:  
  카드 레이아웃은 단순 grid가 아닌 asymmetric 또는 overlap 구성 고려.  
  카드 로드 시 staggered fade-in (각 카드 `animation-delay` 차등 적용).

  **해야 할 일**:
  - `client/src/pages/AgentsPage.jsx` 작성
  - `useEffect`로 `getAgents()` 호출, 상태 목록 렌더링
  - 각 카드: 이름(Syne bold), 역할(mono muted), StatusBadge, 마지막 실행 시각
  - 상태 변경: 각 카드에 드롭다운 + 변경 버튼 → `updateAgentStatus()` 호출 후 재조회
  - 에이전트 이름 클릭 → `/agents/:id` 이동 링크 (Task B3 연동)
  - staggered 로드 애니메이션: CSS `animation-delay` 카드별 차등

  **완료 기준**:  
  `/agents` 진입 시 카드 staggered 등장, 상태 배지 색상 정확, 상태 변경 후 즉시 반영

---

- [x] 013. 작업 상태 목록 페이지

  **담당**: 프론트엔드개발자  
  **예상 시간**: 20분  
  **선행 Task**: 009, 010, 011

  **⚠️ frontend-design 스킬 적용**:  
  일반 HTML 테이블이 아닌, 이 시스템 테마에 맞는 데이터 테이블 스타일 적용.  
  행 hover 시 미묘한 배경 변화, 상태 컬럼은 `JetBrains Mono` 폰트.

  **해야 할 일**:
  - `client/src/pages/TasksPage.jsx` 작성
  - `getTasks()` 호출, 테이블 렌더링: Task ID(mono), 요약, StatusBadge, 배정 에이전트
  - 에이전트 ID 필터 드롭다운 → `getTasks(agentId)` 재호출
  - 상태 변경: 각 행 인라인 드롭다운 → `updateTaskStatus()` 후 재조회
  - 빈 데이터 상태 처리 (필터 결과 없을 때 안내 메시지)

  **완료 기준**:  
  작업 목록 표시, 에이전트 필터 동작, 상태 변경 후 테이블 갱신

---

- [x] 014. 로그/메모 패널 페이지

  **담당**: 프론트엔드개발자  
  **예상 시간**: 20분  
  **선행 Task**: 009, 010

  **⚠️ frontend-design 스킬 적용**:  
  터미널/로그 뷰어 미적감각 적용 — `JetBrains Mono`, 어두운 inner bg, 스크롤 영역.  
  로그 항목은 timestamp를 `--text-muted`로, 메시지를 `--text-primary`로 구분.

  **해야 할 일**:
  - `client/src/pages/LogsPage.jsx` 작성
  - 좌측 2/3: 로그 목록 — 에이전트 ID 필터 드롭다운, 스크롤 영역
  - 우측 1/3: 메모 목록 + textarea 입력 폼
  - `addMemo(content)` 호출 성공 후 목록 즉시 갱신 (재조회)
  - 빈 content 제출 시 인라인 에러 메시지 (서버 400 응답 처리)
  - 로그 영역: `font-family: var(--font-mono)`, inner 배경 `--bg-overlay`

  **완료 기준**:  
  로그 터미널 스타일 렌더링, 메모 추가 후 목록 갱신, 빈 메모 에러 표시

---

- [x] 015. 모델 전략 체크리스트 페이지

  **담당**: 프론트엔드개발자  
  **예상 시간**: 15분  
  **선행 Task**: 009, 010

  **⚠️ frontend-design 스킬 적용**:  
  라디오 버튼이 아닌, 선택 가능한 카드 형태. 선택 시 `--accent` 테두리 + 내부 glow 효과.  
  선택 해제 상태는 흐릿하게, 선택 상태는 선명하게 대비.

  **해야 할 일**:
  - `client/src/pages/StrategiesPage.jsx` 작성
  - 전략 카드 목록: 이름(Syne bold), 설명(mono muted), 선택 상태 강조
  - 선택된 카드: `border: 1px solid var(--accent)`, `box-shadow: 0 0 12px var(--accent)40`
  - 카드 클릭 → `selectStrategy(id)` 호출 후 목록 재조회
  - 상단에 현재 선택 전략 이름 표시: "현재 전략: {name}"

  **완료 기준**:  
  전략 클릭 시 선택 카드 glow 강조, 1개만 활성화, 상단 텍스트 갱신

---

- [x] 016. 메인 대시보드 요약 화면

  **담당**: 프론트엔드개발자  
  **예상 시간**: 15분  
  **선행 Task**: 012, 013, 014, 015

  **⚠️ frontend-design 스킬 적용**:  
  메인 화면은 가장 인상적이어야 함. 4개 요약 카드 + 포인트 시각 요소.  
  숫자 데이터는 크게 표시, 컨텍스트 레이블은 작게 — editorial 타이포그래피.

  **해야 할 일**:
  - `client/src/pages/DashboardPage.jsx` 작성
  - `getDashboardSummary()` 호출
  - 4개 요약 카드: 에이전트 수, 진행 중 Task 수, 최근 로그 메시지, 현재 전략 이름
  - 숫자 카드: 큰 수치(`font-size: 3rem`, Syne bold) + 레이블(mono small)
  - 에러 배너 연동: `hasError: true`이면 배너 props 전달
  - 각 카드 클릭 시 해당 페이지로 이동

  **완료 기준**:  
  메인 화면에서 4개 수치 표시, 카드 클릭 시 해당 화면 이동

---

- [x] 017. 백엔드 API 테스트 (Vitest + Supertest)

  **담당**: 테스트작성자  
  **예상 시간**: 20분  
  **선행 Task**: 003, 004, 005, 006, 007

  **해야 할 일**:
  - `server/` 폴더에 `vitest.config.js` + Supertest 설치
  - `server/__tests__/agents.test.js`: `GET /api/agents` 200, `PATCH status` 동작
  - `server/__tests__/tasks.test.js`: 전체 조회, agentId 필터, 상태 변경
  - `server/__tests__/memos.test.js`: 정상 메모 201, 빈 content 400
  - `server/__tests__/strategies.test.js`: 선택 후 1개만 selected:true
  - `server/package.json`에 `"test": "vitest run"` 추가

  **완료 기준**:  
  `npm test` (server/) 실행 시 모든 테스트 통과

---

- [x] 018. 전체 연동 확인 + 더미 데이터 보강

  **담당**: QA엔지니어  
  **예상 시간**: 15분  
  **선행 Task**: 016, 017

  **해야 할 일**:
  - 브라우저에서 5개 화면(`/`, `/agents`, `/tasks`, `/logs`, `/strategies`) 순서대로 탐색
  - 서버 콘솔과 브라우저 DevTools 네트워크 탭 동시 확인
  - 더미 데이터 부족 시 스토어 초기 데이터 보강 (에이전트 5개, Task 8개 이상)
  - 발견된 이슈 목록 작성 (404, CORS, 빈 화면, 스타일 깨짐)
  - 발견된 이슈 수정 또는 후속 Task로 등록

  **완료 기준**:  
  5개 화면 모두 데이터 표시, 브라우저 콘솔 오류 없음

---

---

- [x] 019. 에이전트 상태 파일 프로토콜 정의

  **담당**: 아키텍트  
  **예상 시간**: 10분  
  **선행 Task**: 없음 (001과 병렬 시작 가능)

  **해야 할 일**:
  - `.omo/runtime/` 디렉터리 생성
  - `.omo/runtime/agent-states.json` 초기 파일 생성 — 현재 에이전트 목록 기반 더미 상태 포함:
    ```json
    {
      "updatedAt": "2026-05-21T10:00:00Z",
      "agents": [
        { "id": "orchestrator", "name": "오케스트레이터", "role": "orchestrator",
          "status": "IDLE", "currentTask": null, "lastRunAt": null },
        { "id": "planner", "name": "플래너", "role": "planner",
          "status": "IDLE", "currentTask": null, "lastRunAt": null }
      ]
    }
    ```
  - `AGENTS.md`에 정의된 모든 역할(12개)에 대응하는 항목 포함
  - `.omo/runtime/README.md` 작성: 파일 업데이트 방법 설명 (1~2줄)

  **완료 기준**:  
  `.omo/runtime/agent-states.json`이 존재하고, `JSON.parse`로 파싱 성공

---

- [x] 020. .opencode/agents/*.md 상태 갱신 지시 추가

  **담당**: 에이전트 운영자  
  **예상 시간**: 15분  
  **선행 Task**: 019

  **해야 할 일**:
  - `.opencode/agents/` 하위 각 에이전트 정의 파일에 **상태 보고 규칙** 추가:
    ```markdown
    ## 상태 보고 (필수)
    작업 시작 시: `.omo/runtime/agent-states.json`의 자신 항목을 `status: "RUNNING"`, `currentTask: "[현재 작업명]"`으로 업데이트
    작업 완료 시: `status: "IDLE"`, `lastRunAt: [ISO 시각]`, `currentTask: null`로 업데이트
    오류 발생 시: `status: "ERROR"`, `currentTask: "[오류 내용]"`으로 업데이트
    업데이트 방법: Edit 도구로 .omo/runtime/agent-states.json 직접 수정
    ```
  - orchestrator, planner, architect, server-developer, frontend-developer 우선 적용
  - 나머지 에이전트(reviewer, qa-engineer, test-writer 등)도 동일하게 적용

  **완료 기준**:  
  각 에이전트 정의 파일에 "상태 보고" 섹션이 추가됨, 규칙이 명확하고 실행 가능한 형태

---

## 보강 Tasks (Wave 4B)

---

- [x] B1. SSE 클라이언트 연동 (useEventSource 훅)

  **담당**: 프론트엔드개발자  
  **예상 시간**: 15분  
  **선행 Task**: 008, 012

  **해야 할 일**:
  - `client/src/hooks/useEventSource.js` 작성
    ```js
    // GET /api/agents/stream EventSource 연결
    // onmessage → JSON.parse → setAgents(data)
    // cleanup: eventSource.close()
    ```
  - `AgentsPage.jsx`에서 `useEffect` polling 대신 `useEventSource` 적용
  - 연결 상태 표시: 네비게이션 우측 상단 `●` 인디케이터 (연결됨=초록, 끊김=빨강)

  **완료 기준**:  
  에이전트 상태를 서버에서 변경 후 3초 이내 브라우저 카드 자동 갱신 (새로고침 없이)

---

- [x] B2. 에러 알림 배너 (ErrorContext)

  **담당**: 프론트엔드개발자  
  **예상 시간**: 10분  
  **선행 Task**: 009, 010

  **해야 할 일**:
  - `client/src/context/ErrorContext.jsx`: `hasError` 상태 + Provider 작성
  - `App.jsx`에 Provider 감싸기
  - `NavBar.jsx` 또는 `Layout.jsx`에 배너 렌더링:
    - `hasError=true` 시: `⚠ ERROR 상태 에이전트가 있습니다` 배너 표시
    - 배너 색상: `--status-error` 배경, 클릭 시 `/agents` 이동
    - 닫기(X) 버튼으로 세션 내 숨김 처리
  - `DashboardPage`·`AgentsPage`에서 `hasError` 감지 시 Context 업데이트

  **완료 기준**:  
  ERROR 에이전트 존재 시 모든 페이지 상단 배너 표시, 없으면 미표시

---

- [x] B3. 에이전트 상세 페이지

  **담당**: 프론트엔드개발자  
  **예상 시간**: 20분  
  **선행 Task**: 010, 012

  **⚠️ frontend-design 스킬 적용**:  
  상세 페이지는 3단 레이아웃 또는 탭 구조로 정보 밀도 높게 구성.  
  에이전트 헤더 섹션은 큰 이름 + 상태 배지 + 역할을 시각적으로 강조.

  **해야 할 일**:
  - `client/src/pages/AgentDetailPage.jsx` 작성 (route: `/agents/:id`)
  - 상단 헤더: 에이전트 이름(Syne 2rem), 역할(mono), StatusBadge, 마지막 실행 시각
  - 하단 2분할: 좌측 해당 에이전트 Task 목록 테이블, 우측 로그 목록
  - `getAgent(id)`, `getTasks(id)`, `getLogs(id)` 병렬 호출 (`Promise.all`)
  - `App.jsx`에 `/agents/:id` 라우트 추가

  **완료 기준**:  
  에이전트 카드 이름 클릭 → 상세 페이지, Task·로그 모두 정확히 표시

---

## Final Verification Wave

- [x] F1. 5개 화면 탐색 — 데이터 표시, 버튼 동작, 콘솔 오류 없음
- [x] F2. `npm test` (server/) — 모든 API 테스트 통과
- [x] F3. 에이전트 상태를 ERROR로 변경 → 배너 표시 확인
- [x] F4. SSE 연결 인디케이터 초록 표시, 상태 변경 후 자동 갱신 확인
- [x] F5. 디자인 체크: JetBrains Mono 적용, RUNNING pulse, 전략 선택 glow 확인

---

## Success Criteria

```bash
# 서버 기동
node server/index.js          # 포트 3001 기동

# 클라이언트 기동
cd client && npm run dev       # 포트 5173 기동

# 테스트
cd server && npm test          # 모든 API 테스트 PASS

# 브라우저
open http://localhost:5173     # 5개 화면 정상 표시
```

### 최종 체크리스트
- [ ] 메인 대시보드 — 4개 요약 카드 + editorial 타이포그래피
- [ ] 에이전트 카드 — staggered 등장, 상태 배지 + pulse(RUNNING)
- [ ] 작업 목록 — 테이블, 에이전트 필터, 상태 변경
- [ ] 로그/메모 패널 — 터미널 스타일 로그, 메모 추가
- [ ] 전략 체크리스트 — 선택 카드 glow, 1개 단일 선택
- [ ] 에러 배너 — ERROR 에이전트 존재 시 전역 표시
- [ ] 에이전트 상세 페이지 — Task·로그 드릴다운
- [ ] SSE 실시간 갱신 — 새로고침 없이 상태 반영
- [ ] 디자인 — Industrial Dark 테마, JetBrains Mono + Syne 폰트

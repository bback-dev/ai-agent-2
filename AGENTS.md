# 에이전트 역할 정리

이 저장소의 에이전트는 `.opencode/agents/`에 정의한다.

## 역할 목록

| 역할 | 파일 | 책임 |
|---|---|---|
| 오케스트레이터 | `.opencode/agents/orchestrator.md` | 여러 에이전트의 순서, 우선순위, 결과 통합 |
| 플래너 | `.opencode/agents/planner.md` | 요구사항을 Task 단위로 분해 |
| 아키텍트 | `.opencode/agents/architect.md` | 전체 구조와 기술적 방향 설계 |
| 디자이너 | `.opencode/agents/designer.md` | 화면의 시각적 방향과 정보 구조 설계 |
| 프론트엔드개발자 | `.opencode/agents/frontend-developer.md` | 프론트엔드 UI/상호작용 구현 |
| 서버개발자 | `.opencode/agents/server-developer.md` | 서버 기능, API, 테스트 구현 |
| 에이전트 운영자 | `.opencode/agents/agent-operator.md` | 에이전트 생성, 권한, 실행 정책 관리 |
| 리뷰어 | `.opencode/agents/reviewer.md` | 구현 결과의 누락/충돌/설계 문제 검토 |
| QA엔지니어 | `.opencode/agents/qa-engineer.md` | 요구사항 충족 여부와 실패 케이스 검증 |
| 테스트작성자 | `.opencode/agents/test-writer.md` | 오케스트레이션/핵심 기능 테스트 작성 |
| 관찰자 | `.opencode/agents/observer.md` | 실행 상태, 지연, 실패율, 병목 추적 |
| 릴리즈매니저 | `.opencode/agents/release-manager.md` | 배포, 롤백, 버전 관리, 사전 체크 조정 |

## 운영 원칙

- 직접 구현은 담당 역할만 수행한다.
- 역할 간 중복 작업을 피한다.
- 검증 가능한 단위로 일을 나눈다.
- 배포 전에는 테스트/검증 결과를 우선 확인한다.

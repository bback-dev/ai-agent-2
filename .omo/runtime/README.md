# 에이전트 상태 파일

## 파일 경로
`.omo/runtime/agent-states.json`

## 스키마
```json
{
  "updatedAt": "ISO 8601 타임스탬프",
  "agents": [
    {
      "id": "에이전트 ID (고유값)",
      "name": "에이전트 한글 이름",
      "role": "역할 식별자",
      "status": "IDLE | RUNNING | ERROR",
      "currentTask": "현재 수행 중인 작업명 (없으면 null)",
      "lastRunAt": "마지막 실행 종료 시각 ISO 8601 (없으면 null)"
    }
  ]
}
```

## 에이전트 업데이트 방법
각 에이전트는 작업 시작/완료/오류 시 **Edit 도구**로 이 파일의 해당 항목을 직접 수정한다.

- **작업 시작 시**: `status: "RUNNING"`, `currentTask: "작업명"`, `updatedAt` 갱신
- **작업 완료 시**: `status: "IDLE"`, `currentTask: null`, `lastRunAt: ISO시각`, `updatedAt` 갱신
- **오류 발생 시**: `status: "ERROR"`, `currentTask: "오류 내용"`, `updatedAt` 갱신

## 읽기 주체
Express 서버가 `fs.watch()`로 이 파일 변화를 감지하여 SSE로 대시보드에 push한다.

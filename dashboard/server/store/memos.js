import { v4 as uuidv4 } from 'uuid';

const memosArray = [
  { id: 'memo-001', content: '대시보드 디자인은 Industrial Dark 테마 적용 예정', createdAt: '2026-05-21T06:01:00.000Z' },
  { id: 'memo-002', content: 'SSE 연결 상태 인디케이터: 상단 우측 • 표시', createdAt: '2026-05-21T06:02:00.000Z' },
];

export function getAll() {
  return [...memosArray];
}

export function addMemo(content) {
  if (!content || content.trim() === '') {
    throw new Error('Memo content cannot be empty');
  }
  const memo = {
    id: uuidv4(),
    content: content.trim(),
    createdAt: new Date().toISOString(),
  };
  memosArray.push(memo);
  return memo;
}

const strategiesMap = new Map();

const INITIAL_STRATEGIES = [
  {
    id: 'committee',
    name: '위원회형',
    description: '여러 에이전트가 동등하게 토론하고 합의를 통해 결정. 복잡한 문제에 적합하며 편향 최소화.',
    selected: true,
  },
  {
    id: 'leader',
    name: '리더형',
    description: '오케스트레이터가 주도하고 나머지 에이전트는 지시를 따름. 빠른 실행과 일관성 확보.',
    selected: false,
  },
  {
    id: 'solo',
    name: '단독형',
    description: '단일 에이전트가 모든 작업을 처리. 단순하고 빠른 작업에 최적화, 오버헤드 최소.',
    selected: false,
  },
  {
    id: 'voting',
    name: '투표형',
    description: '각 에이전트가 독립적으로 결론을 내리고 다수결로 최종 결정. 높은 신뢰성 확보.',
    selected: false,
  },
];

INITIAL_STRATEGIES.forEach(s => strategiesMap.set(s.id, s));

export function getAll() {
  return Array.from(strategiesMap.values());
}

export function getSelected() {
  return Array.from(strategiesMap.values()).find(s => s.selected) || null;
}

export function selectStrategy(id) {
  if (!strategiesMap.has(id)) return null;
  // 모두 false로 초기화
  strategiesMap.forEach((s, key) => {
    strategiesMap.set(key, { ...s, selected: false });
  });
  // 선택 항목만 true
  const target = strategiesMap.get(id);
  strategiesMap.set(id, { ...target, selected: true });
  return strategiesMap.get(id);
}

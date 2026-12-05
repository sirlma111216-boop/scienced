/** 강사가 직접 제작한 수업 활동용 음악. 선택과 재생은 항상 수동이다. */
export const CLASSROOM_MUSIC = [
  { id: 'activity-01', title: '혼자 생각하고 쓰는 시간', mood: '따뜻한 피아노' },
  { id: 'activity-02', title: '짝과 의견 나누기', mood: '가벼운 어쿠스틱' },
  { id: 'activity-03', title: '모둠 토론', mood: '차분한 로파이' },
  { id: 'activity-04', title: '자료 읽고 근거 찾기', mood: '맑은 앰비언트' },
  { id: 'activity-05', title: '탐구 활동과 실험 준비', mood: '작은 발견' },
  { id: 'activity-06', title: '결과 정리와 그래프 해석', mood: '고른 흐름' },
  { id: 'activity-07', title: '아이디어 떠올리기', mood: '산뜻한 보사노바' },
  { id: 'activity-08', title: '개념도·포스터 만들기', mood: '차분한 창작 시간' },
  { id: 'activity-09', title: '학기 소감 작성', mood: '조용한 돌아봄' },
  { id: 'activity-10', title: '소감 포스트잇 읽기와 마무리', mood: '따뜻한 여운' },
].map(track => ({ ...track, src: `/audio/classroom/${track.id}.mp3` }))

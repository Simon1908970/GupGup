-- 2026-11-29 사용자 요청: 급수(level)/유형(type) 배지 없이 질문과 답변으로만
-- 구성하기로 해서 두 컬럼을 제거한다. 0038에서 막 재생성한 테이블이라 데이터가
-- 없는 상태라 drop column으로 안전하게 처리.
alter table topik_questions
  drop column level,
  drop column type;

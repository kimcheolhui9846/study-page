/**
 * 자유학습 호출의 시간 상한. 서버(호출 타임아웃)와 화면(남은 시간 표시)이 같은 숫자를 본다.
 *
 * ★ 브라우저에서도 import 한다 — 서버 전용 모듈(DB·키)을 끌어오지 않는다.
 *
 * 2026-12-12 운영에서 terra 호출 3건이 60초 타임아웃으로 실패했다 (입력이 길 때).
 * 성공한 호출은 12~22초였지만 추론이 길어지면 60초를 넘는다. terra 상한을 늘린다.
 *
 * Vercel 상한에서 거꾸로 정했다: 대화 행동 = 대화 80 + 자료 200 + 여유 20 = 300초.
 * (2026-12-12 대화 모델도 terra 로 바꿔 대화 호출에 80초를 준다. 모델이 같아도 역할별 시간이다)
 *
 * 라우트의 `maxDuration` 은 정적 숫자여야 해서 여기서 import 할 수 없다.
 * 대신 tests/study/timing.test.ts 가 「maxDuration ≥ 이 예산 + 여유」를 단언한다.
 * Vercel 함수 상한(300초)을 넘기지 않는다.
 */

/** 자료·피드백 호출 1회 */
export const WORK_TIMEOUT_MS = 200_000
/** 대화 호출 1회 */
export const CHAT_TIMEOUT_MS = 80_000

/** 화면이 기다리는 최대 시간. 한 행동이 부르는 유료 호출의 타임아웃 합이다 */
export const ACTION_BUDGET_MS = {
  /** 시작 — 자료 1 */
  start: WORK_TIMEOUT_MS,
  /** 추가 문제·더 쉽게 — 자료 1 */
  more: WORK_TIMEOUT_MS,
  /** 제출 — 자료 1 */
  submit: WORK_TIMEOUT_MS,
  /** 대화 — 대화 1, 자료 요청이면 자료 1 더 */
  messages: CHAT_TIMEOUT_MS + WORK_TIMEOUT_MS,
} as const

export type StudyAction = keyof typeof ACTION_BUDGET_MS

import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { CHAT_MODEL, WORK_MODEL } from '../../lib/llm/pricing'
import { callTimeoutMs } from '../../lib/study/call'
import {
  ACTION_BUDGET_MS, CHAT_TIMEOUT_MS, WORK_TIMEOUT_MS, type StudyAction,
} from '../../lib/study/timing'

/** 라우트 maxDuration 은 정적 숫자라 import 대신 소스에서 읽는다 */
function maxDuration(file: string): number {
  const src = readFileSync(join(process.cwd(), file), 'utf8')
  const m = src.match(/export const maxDuration = (\d+)/)
  if (!m) throw new Error(`${file} 에 maxDuration 이 없다`)
  return Number(m[1])
}

const ROUTES: Record<StudyAction, string> = {
  start: 'app/api/study/sessions/route.ts',
  more: 'app/api/study/sessions/[id]/more/route.ts',
  submit: 'app/api/study/sessions/[id]/submit/route.ts',
  messages: 'app/api/study/sessions/[id]/messages/route.ts',
}

/** DB 읽기·쓰기와 콜드 스타트에 남겨 둘 여유 */
const MARGIN_S = 20
/** Vercel 함수 상한 */
const PLATFORM_MAX_S = 300

describe('호출 타임아웃', () => {
  it('대화는 짧게, 자료·피드백은 길게', () => {
    expect(callTimeoutMs(CHAT_MODEL)).toBe(CHAT_TIMEOUT_MS)
    expect(callTimeoutMs(WORK_MODEL)).toBe(WORK_TIMEOUT_MS)
    expect(WORK_TIMEOUT_MS).toBeGreaterThan(60_000) // 2026-12-12 60초에서 잘렸다
  })
})

describe.each(Object.entries(ROUTES) as [StudyAction, string][])('%s 라우트', (action, file) => {
  it('maxDuration 이 화면 예산 + 여유를 덮고, 플랫폼 상한 안이다', () => {
    const s = maxDuration(file)
    expect(s * 1000).toBeGreaterThanOrEqual(ACTION_BUDGET_MS[action] + MARGIN_S * 1000)
    expect(s).toBeLessThanOrEqual(PLATFORM_MAX_S)
  })
})

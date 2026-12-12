import { withSession } from '@/lib/session/guard'
import { studyDeps } from '@/lib/study/deps'
import { sendMessage } from '@/lib/study/engine'
import { invalid, parseId, readBody, text, toResponse } from '@/lib/study/http'
import { isRequestId } from '@/lib/study/requests'

/**
 * 학습 중 메시지. ← 돈 (대화 1회, 자료 요청이면 자료 1회 더 — 둘 다 terra)
 * 두 호출이 이어질 수 있어 시간 상한을 넉넉히 둔다 (대화 80초 + 자료 200초, lib/study/timing.ts).
 */
export const maxDuration = 300

export const POST = withSession<{ id: string }>(async (req, _session, ctx) => {
  const sessionId = parseId((await ctx.params).id)
  const body = await readBody(req)
  const message = text(body?.text, 4_000)
  if (!sessionId || !body || !message || !isRequestId(body.requestId)) return invalid()

  const problemId = typeof body.problemId === 'number' && Number.isSafeInteger(body.problemId)
    ? body.problemId
    : undefined

  const r = await sendMessage(studyDeps(), { sessionId, text: message, problemId, requestId: body.requestId })
  return toResponse(r)
})

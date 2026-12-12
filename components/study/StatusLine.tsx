'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { ActionStatus } from './hooks'

/**
 * 남은 초. 서버의 호출 타임아웃 합(lib/study/timing.ts)에서 거꾸로 센다.
 * 0 이 되면 서버가 곧 실패로 끝낸다 — 그때까지는 결과를 기다린다고 말한다.
 *
 * 브라우저 안의 시계일 뿐 서버에 아무것도 보내지 않는다 (하트비트 금지, AGENTS.md).
 */
function Countdown({ startedAt, budgetMs }: { startedAt: number; budgetMs: number }) {
  const [left, setLeft] = useState(Math.ceil(budgetMs / 1000))

  useEffect(() => {
    const tick = () => setLeft(Math.max(0, Math.ceil((startedAt + budgetMs - performance.now()) / 1000)))
    const t = setInterval(tick, 250)
    return () => clearInterval(t)
  }, [startedAt, budgetMs])

  // 매초 바뀌는 숫자를 화면 낭독기가 매번 읽지 않게 숨기고, 상한은 한 번만 알린다.
  return (
    <>
      <span aria-hidden className="tabular-nums">
        {left > 0 ? `· 최대 ${left}초 남음` : '· 시간 상한에 닿았다. 결과를 기다리는 중'}
      </span>
      <span className="sr-only">최대 {Math.ceil(budgetMs / 1000)}초까지 걸릴 수 있다</span>
    </>
  )
}

/** 쓰는 중 표시. 점 셋이 번갈아 깜박인다 (움직임 줄이기 설정이면 멈춘다) */
export function Writing({ text, wait }: { text: string; wait?: ActionStatus['wait'] }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-muted" role="status">
      <span aria-hidden className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-1.5 w-1.5 animate-blink rounded-full bg-muted" style={{ animationDelay: `${i * 0.18}s` }} />
        ))}
      </span>
      {text}
      {wait && <Countdown startedAt={wait.startedAt} budgetMs={wait.budgetMs} />}
    </p>
  )
}

/** 행동의 결과 한 줄. 상태마다 색과 문구가 다르다 */
export function StatusLine({ status, busyText, onRetry }: {
  status: ActionStatus
  busyText: string
  /** 연결 끊김이면 같은 요청을, 실패면 새 요청을 보낸다 */
  onRetry?: () => void
}) {
  if (status.busy) return <Writing text={busyText} wait={status.wait} />
  if (!status.state || status.state === 'ok') return null

  const tone = status.state === 'in-progress' ? 'text-warn' : 'text-stop'
  return (
    <p className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] leading-relaxed ${tone}`} role="alert">
      <span>{status.message}</span>
      {status.state === 'expired' && (
        <Link href="/login" className="underline underline-offset-4">다시 로그인</Link>
      )}
      {onRetry && (status.state === 'network' || status.state === 'failed' || status.state === 'save-failed') && (
        <button type="button" onClick={onRetry} className="underline underline-offset-4">
          다시 시도
        </button>
      )}
    </p>
  )
}

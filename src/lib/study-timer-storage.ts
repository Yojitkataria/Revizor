export type TimerMode = 'study' | 'revision'

export interface PersistedStudyTimer {
  subjectId: string
  topicId: string
  topicName: string
  targetMinutes: number
  elapsedSeconds: number
  isRunning: boolean
  lastTickAt: number | null
  mode: TimerMode
  accuracy?: number
}

const TIMER_KEY = 'revizor-active-timer'

export function loadActiveTimer(): PersistedStudyTimer | null {
  try {
    const raw = localStorage.getItem(TIMER_KEY)
    if (!raw) return null
    return JSON.parse(raw) as PersistedStudyTimer
  } catch {
    return null
  }
}

export function saveActiveTimer(timer: PersistedStudyTimer | null): void {
  if (timer) localStorage.setItem(TIMER_KEY, JSON.stringify(timer))
  else localStorage.removeItem(TIMER_KEY)
}

export function syncElapsed(timer: PersistedStudyTimer): PersistedStudyTimer {
  if (!timer.isRunning || !timer.lastTickAt) return timer
  const delta = Math.floor((Date.now() - timer.lastTickAt) / 1000)
  return {
    ...timer,
    elapsedSeconds: timer.elapsedSeconds + delta,
    lastTickAt: Date.now(),
  }
}

export function formatTimerDisplay(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = totalSeconds % 60
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { toast } from 'sonner'
import { useApp } from '@/context/AppContext'
import {
  loadActiveTimer,
  saveActiveTimer,
  syncElapsed,
  type PersistedStudyTimer,
  type TimerMode,
} from '@/lib/study-timer-storage'

interface StudyTimerContextValue {
  timer: PersistedStudyTimer | null
  isActive: (subjectId: string, topicId: string) => boolean
  startTimer: (
    subjectId: string,
    topicId: string,
    topicName: string,
    targetMinutes: number,
    mode: TimerMode,
    accuracy?: number
  ) => void
  pauseTimer: () => void
  resumeTimer: () => void
  stopTimer: () => void
}

const StudyTimerContext = createContext<StudyTimerContextValue | null>(null)

export function StudyTimerProvider({ children }: { children: ReactNode }) {
  const { markTopicComplete, completeTopicRevision } = useApp()
  const [timer, setTimer] = useState<PersistedStudyTimer | null>(() => {
    const saved = loadActiveTimer()
    return saved ? syncElapsed(saved) : null
  })
  const completedRef = useRef(false)

  const finishSession = useCallback(
    (t: PersistedStudyTimer, auto: boolean) => {
      if (completedRef.current) return
      completedRef.current = true

      const studiedMinutes = Math.max(1, Math.round(t.elapsedSeconds / 60))

      if (t.mode === 'study') {
        markTopicComplete(t.subjectId, t.topicId, studiedMinutes)
        toast.success(auto ? 'Target reached — topic marked complete!' : 'Study session logged', {
          description: t.topicName,
        })
      } else {
        completeTopicRevision(t.subjectId, t.topicId, t.accuracy ?? 80, studiedMinutes)
        toast.success(auto ? 'Revision session complete!' : 'Revision time logged', {
          description: t.topicName,
        })
      }

      saveActiveTimer(null)
      setTimer(null)
      setTimeout(() => {
        completedRef.current = false
      }, 500)
    },
    [markTopicComplete, completeTopicRevision]
  )

  const checkTarget = useCallback(
    (t: PersistedStudyTimer) => {
      const targetSeconds = t.targetMinutes * 60
      if (t.elapsedSeconds >= targetSeconds) {
        finishSession(t, true)
        return true
      }
      return false
    },
    [finishSession]
  )

  useEffect(() => {
    if (!timer) return
    saveActiveTimer(timer)
    if (checkTarget(timer)) return

    if (!timer.isRunning) return

    const id = window.setInterval(() => {
      setTimer((prev) => {
        if (!prev || !prev.isRunning) return prev
        const next: PersistedStudyTimer = {
          ...prev,
          elapsedSeconds: prev.elapsedSeconds + 1,
          lastTickAt: Date.now(),
        }
        if (next.elapsedSeconds >= next.targetMinutes * 60) {
          finishSession(next, true)
          return null
        }
        return next
      })
    }, 1000)

    return () => clearInterval(id)
  }, [timer?.isRunning, timer?.subjectId, timer?.topicId, checkTarget, finishSession])

  useEffect(() => {
    const saved = loadActiveTimer()
    if (!saved) return
    const synced = syncElapsed(saved)
    if (synced.elapsedSeconds >= synced.targetMinutes * 60) {
      finishSession(synced, true)
    } else {
      setTimer(synced)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const startTimer = useCallback(
    (
      subjectId: string,
      topicId: string,
      topicName: string,
      targetMinutes: number,
      mode: TimerMode,
      accuracy?: number
    ) => {
      completedRef.current = false
      if (timer?.isRunning && (timer.subjectId !== subjectId || timer.topicId !== topicId)) {
        toast.message('Switched to new study timer')
      }
      const next: PersistedStudyTimer = {
        subjectId,
        topicId,
        topicName,
        targetMinutes: Math.max(1, targetMinutes),
        elapsedSeconds: 0,
        isRunning: true,
        lastTickAt: Date.now(),
        mode,
        ...(mode === 'revision' && accuracy !== undefined ? { accuracy } : {}),
      }
      saveActiveTimer(next)
      setTimer(next)
      toast.info(`Timer started — ${targetMinutes} min target`, { description: topicName })
    },
    [timer]
  )

  const pauseTimer = useCallback(() => {
    setTimer((prev) => {
      if (!prev) return prev
      const next = { ...prev, isRunning: false, lastTickAt: null }
      saveActiveTimer(next)
      return next
    })
  }, [])

  const resumeTimer = useCallback(() => {
    setTimer((prev) => {
      if (!prev) return prev
      const next = { ...prev, isRunning: true, lastTickAt: Date.now() }
      saveActiveTimer(next)
      return next
    })
  }, [])

  const stopTimer = useCallback(() => {
    saveActiveTimer(null)
    setTimer(null)
    toast.message('Timer stopped')
  }, [])

  const isActive = useCallback(
    (subjectId: string, topicId: string) =>
      timer?.subjectId === subjectId && timer?.topicId === topicId,
    [timer]
  )

  return (
    <StudyTimerContext.Provider
      value={{ timer, isActive, startTimer, pauseTimer, resumeTimer, stopTimer }}
    >
      {children}
    </StudyTimerContext.Provider>
  )
}

export function useStudyTimer() {
  const ctx = useContext(StudyTimerContext)
  if (!ctx) throw new Error('useStudyTimer must be used within StudyTimerProvider')
  return ctx
}

import { Play, Pause, Square, Timer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { useStudyTimer } from '@/context/StudyTimerContext'
import { formatTimerDisplay } from '@/lib/study-timer-storage'
import type { TimerMode } from '@/lib/study-timer-storage'
import { cn } from '@/lib/utils'

export function StudyTimerControls({
  subjectId,
  topicId,
  topicName,
  targetMinutes,
  mode,
  accuracy,
  disabled,
}: {
  subjectId: string
  topicId: string
  topicName: string
  targetMinutes: number
  mode: TimerMode
  accuracy?: number
  disabled?: boolean
}) {
  const { timer, isActive, startTimer, pauseTimer, resumeTimer, stopTimer } = useStudyTimer()
  const active = isActive(subjectId, topicId)
  const targetSeconds = targetMinutes * 60
  const elapsed = active && timer ? timer.elapsedSeconds : 0
  const progress = Math.min(100, (elapsed / targetSeconds) * 100)
  const remaining = Math.max(0, targetSeconds - elapsed)

  if (!active) {
    return (
      <Button
        size="sm"
        variant="outline"
        className="gap-1"
        disabled={disabled}
        onClick={() => startTimer(subjectId, topicId, topicName, targetMinutes, mode, accuracy)}
      >
        <Play className="h-3 w-3" />
        Start timer
      </Button>
    )
  }

  return (
    <div
      className={cn(
        'flex flex-col gap-2 w-full sm:w-auto min-w-[200px] p-2.5 rounded-lg border',
        'bg-primary/5 border-primary/20'
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-medium text-primary">
          <Timer className="h-3.5 w-3.5" />
          {timer?.isRunning ? 'Studying…' : 'Paused'}
        </div>
        <span className="text-xs tabular-nums text-muted-foreground">
          {formatTimerDisplay(elapsed)} / {formatTimerDisplay(targetSeconds)}
        </span>
      </div>
      <Progress value={progress} className="h-1.5" />
      <p className="text-[10px] text-muted-foreground">
        {remaining > 0
          ? `${formatTimerDisplay(remaining)} left — auto-completes at target`
          : 'Target reached…'}
      </p>
      <div className="flex gap-1">
        {timer?.isRunning ? (
          <Button size="sm" variant="outline" className="gap-1 h-7 flex-1" onClick={pauseTimer}>
            <Pause className="h-3 w-3" /> Pause
          </Button>
        ) : (
          <Button size="sm" variant="outline" className="gap-1 h-7 flex-1" onClick={resumeTimer}>
            <Play className="h-3 w-3" /> Resume
          </Button>
        )}
        <Button size="sm" variant="ghost" className="gap-1 h-7" onClick={stopTimer}>
          <Square className="h-3 w-3" /> Stop
        </Button>
      </div>
    </div>
  )
}

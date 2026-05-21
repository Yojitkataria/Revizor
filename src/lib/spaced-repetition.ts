import { addDays, format } from 'date-fns'
import type { Topic } from '@/types'
import { REVISION_INTERVALS } from '@/types'

export function getRevisionInterval(stage: number): number {
  const index = Math.min(Math.max(stage - 1, 0), REVISION_INTERVALS.length - 1)
  return REVISION_INTERVALS[index]
}

export function scheduleNextRevision(
  fromDate: Date,
  nextStage: number
): string {
  const days = getRevisionInterval(nextStage)
  return format(addDays(fromDate, days), 'yyyy-MM-dd')
}

export function startRevisionSchedule(topic: Topic, fromDate = new Date()): Topic {
  return {
    ...topic,
    completed: true,
    revisionStage: 0,
    lastStudiedAt: format(fromDate, 'yyyy-MM-dd'),
    nextRevisionAt: scheduleNextRevision(fromDate, 1),
  }
}

export function completeRevision(
  topic: Topic,
  accuracy?: number,
  completedDate = new Date()
): Topic {
  const newStage = Math.min(topic.revisionStage + 1, REVISION_INTERVALS.length)
  const dateStr = format(completedDate, 'yyyy-MM-dd')
  const history = [
    ...topic.revisionHistory,
    { stage: newStage, date: dateStr, accuracy },
  ]

  const allRevisionsDone = newStage >= REVISION_INTERVALS.length

  return {
    ...topic,
    revisionStage: newStage,
    lastStudiedAt: dateStr,
    nextRevisionAt: allRevisionsDone
      ? undefined
      : scheduleNextRevision(completedDate, newStage + 1),
    revisionHistory: history,
    scores: accuracy !== undefined ? [...topic.scores, accuracy] : topic.scores,
  }
}

export function isRevisionDue(topic: Topic, today: string): boolean {
  if (!topic.completed || !topic.nextRevisionAt) return false
  return topic.nextRevisionAt <= today
}

export function isRevisionOverdue(topic: Topic, today: string): boolean {
  if (!topic.nextRevisionAt) return false
  return topic.nextRevisionAt < today
}

export function getRevisionLabel(stage: number): string {
  if (stage === 0) return 'Initial study'
  if (stage > REVISION_INTERVALS.length) return 'Mastered'
  return `Revision ${stage}`
}

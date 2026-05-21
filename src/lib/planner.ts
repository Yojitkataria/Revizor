import { differenceInDays, format } from 'date-fns'
import type { AppState } from '@/types'
import { getAllTopics, getSubjectWeaknessScore } from './analytics'
import { isRevisionDue, isRevisionOverdue } from './spaced-repetition'
import { formatDate } from './utils'

export interface PlanItem {
  id: string
  type: 'revision' | 'new' | 'weak' | 'catchup'
  topicId: string
  subjectName: string
  topicName: string
  minutes: number
  priority: number
  reason: string
}

export function generateDailyPlan(state: AppState): PlanItem[] {
  const today = formatDate(new Date())
  const topics = getAllTopics(state)
  const availableMinutes = state.settings.dailyStudyHours * 60
  const daysToExam = Math.max(
    1,
    differenceInDays(new Date(state.settings.examDate), new Date())
  )

  const items: PlanItem[] = []

  topics.forEach((t) => {
    if (isRevisionOverdue(t, today)) {
      items.push({
        id: `rev-${t.id}`,
        type: 'catchup',
        topicId: t.id,
        subjectName: t.subjectName,
        topicName: t.name,
        minutes: Math.min(t.estimatedMinutes, 45),
        priority: 100,
        reason: 'Overdue revision',
      })
    } else if (isRevisionDue(t, today)) {
      items.push({
        id: `rev-${t.id}`,
        type: 'revision',
        topicId: t.id,
        subjectName: t.subjectName,
        topicName: t.name,
        minutes: Math.min(t.estimatedMinutes, 40),
        priority: 90 - t.revisionStage,
        reason: `Revision ${t.revisionStage + 1} due today`,
      })
    }
  })

  const weakSubjects = [...state.subjects]
    .map((s) => ({ s, score: getSubjectWeaknessScore(s) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.s.id)

  topics
    .filter((t) => !t.completed)
    .forEach((t) => {
      const isWeak = weakSubjects.includes(t.subjectId)
      const urgency = daysToExam < 30 ? 20 : 10
      items.push({
        id: `new-${t.id}`,
        type: isWeak ? 'weak' : 'new',
        topicId: t.id,
        subjectName: t.subjectName,
        topicName: t.name,
        minutes: t.estimatedMinutes,
        priority: (isWeak ? 70 : 50) + urgency + (5 - t.confidence) * 2,
        reason: isWeak ? 'Weak subject — new topic' : 'Incomplete syllabus topic',
      })
    })

  items.sort((a, b) => b.priority - a.priority)

  const plan: PlanItem[] = []
  let used = 0
  for (const item of items) {
    if (used + item.minutes <= availableMinutes) {
      plan.push(item)
      used += item.minutes
    } else if (used < availableMinutes) {
      plan.push({ ...item, minutes: availableMinutes - used })
      break
    } else break
  }

  return plan
}

export function getExamCountdown(examDate: string) {
  const days = differenceInDays(new Date(examDate), new Date())
  return {
    days: Math.max(0, days),
    label: days <= 0 ? 'Exam day!' : days === 1 ? '1 day left' : `${days} days left`,
    date: format(new Date(examDate), 'dd MMM yyyy'),
  }
}

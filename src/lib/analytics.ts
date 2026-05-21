import { format, subDays, eachDayOfInterval, startOfWeek, endOfWeek } from 'date-fns'
import type { AppState, Subject, Topic } from '@/types'
import { isRevisionDue, isRevisionOverdue } from './spaced-repetition'
import { formatDate } from './utils'

export function getAllTopics(state: AppState): (Topic & { subjectName: string; subjectColor: string })[] {
  return state.subjects.flatMap((s) =>
    s.topics.map((t) => ({ ...t, subjectName: s.name, subjectColor: s.color }))
  )
}

export function getStats(state: AppState) {
  const today = formatDate(new Date())
  const topics = getAllTopics(state)
  const totalTopics = topics.length
  const completedTopics = topics.filter((t) => t.completed).length
  const dueToday = topics.filter((t) => isRevisionDue(t, today)).length
  const overdue = topics.filter((t) => isRevisionOverdue(t, today)).length

  const readiness = totalTopics === 0
    ? 0
    : Math.round(
        topics.reduce((acc, t) => {
          const revProgress = t.revisionStage / 5
          const conf = t.confidence / 5
          const done = t.completed ? 1 : 0
          return acc + (done * 0.4 + revProgress * 0.35 + conf * 0.25) * 100
        }, 0) / totalTopics
      )

  return {
    totalSubjects: state.subjects.length,
    totalTopics,
    completedTopics,
    dueToday,
    overdue,
    readiness,
    streak: state.streak.current,
    longestStreak: state.streak.longest,
  }
}

export function getDailyProgress(state: AppState, days = 14) {
  const end = new Date()
  const start = subDays(end, days - 1)
  const interval = eachDayOfInterval({ start, end })

  return interval.map((d) => {
    const key = format(d, 'yyyy-MM-dd')
    const log = state.studyLogs.find((l) => l.date === key)
    return {
      date: format(d, 'MMM d'),
      fullDate: key,
      topics: log?.topicsCompleted ?? 0,
      revisions: log?.revisionsDone ?? 0,
      minutes: log?.minutesStudied ?? 0,
    }
  })
}

export function getSubjectCompletion(state: AppState) {
  return state.subjects.map((s) => {
    const total = s.topics.length
    const done = s.topics.filter((t) => t.completed).length
    const mastered = s.topics.filter((t) => t.revisionStage >= 5).length
    return {
      name: s.name,
      color: s.color,
      total,
      completed: done,
      mastered,
      percent: total === 0 ? 0 : Math.round((done / total) * 100),
    }
  })
}

export function getHeatmapData(state: AppState, weeks = 12) {
  const end = new Date()
  const start = subDays(end, weeks * 7 - 1)
  const days = eachDayOfInterval({ start, end })
  return days.map((d) => {
    const key = format(d, 'yyyy-MM-dd')
    const log = state.studyLogs.find((l) => l.date === key)
    const intensity = log
      ? Math.min(4, Math.ceil((log.minutesStudied + log.topicsCompleted * 15 + log.revisionsDone * 10) / 60))
      : 0
    return { date: key, intensity, minutes: log?.minutesStudied ?? 0 }
  })
}

export function getWeeklyHours(state: AppState, weeks = 8) {
  const result: { week: string; hours: number }[] = []
  const now = new Date()
  for (let i = weeks - 1; i >= 0; i--) {
    const weekEnd = subDays(now, i * 7)
    const weekStart = startOfWeek(weekEnd, { weekStartsOn: 1 })
    const weekEndDate = endOfWeek(weekEnd, { weekStartsOn: 1 })
    const minutes = state.studyLogs
      .filter((l) => {
        const d = new Date(l.date)
        return d >= weekStart && d <= weekEndDate
      })
      .reduce((sum, l) => sum + l.minutesStudied, 0)
    result.push({
      week: format(weekStart, 'MMM d'),
      hours: Math.round((minutes / 60) * 10) / 10,
    })
  }
  return result
}

export function getRevisionAccuracy(state: AppState) {
  const records = getAllTopics(state).flatMap((t) =>
    t.revisionHistory
      .filter((r) => r.accuracy !== undefined)
      .map((r) => ({
        date: r.date,
        accuracy: r.accuracy!,
        stage: r.stage,
        topic: t.name,
      }))
  )
  return records.slice(-20)
}

export function getSubjectWeaknessScore(subject: Subject): number {
  if (subject.topics.length === 0) return 0
  return (
    subject.topics.reduce((acc, t) => {
      const conf = (6 - t.confidence) / 5
      const rev = t.revisionStage < 3 ? 1 : 0
      const overdue = t.nextRevisionAt && t.nextRevisionAt < formatDate(new Date()) ? 1 : 0
      return acc + conf + rev * 0.5 + overdue
    }, 0) / subject.topics.length
  )
}

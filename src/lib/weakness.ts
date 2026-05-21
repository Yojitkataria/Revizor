import type { AppState } from '@/types'
import { getAllTopics, getSubjectWeaknessScore } from './analytics'
import { isRevisionOverdue } from './spaced-repetition'
import { formatDate } from './utils'

export function getWeaknessReport(state: AppState) {
  const today = formatDate(new Date())
  const topics = getAllTopics(state)

  const overdueRevisions = topics
    .filter((t) => t.completed && isRevisionOverdue(t, today))
    .map((t) => ({
      id: t.id,
      name: t.name,
      subject: t.subjectName,
      dueDate: t.nextRevisionAt!,
      daysLate: Math.ceil(
        (new Date(today).getTime() - new Date(t.nextRevisionAt!).getTime()) /
          (1000 * 60 * 60 * 24)
      ),
    }))
    .sort((a, b) => b.daysLate - a.daysLate)

  const weakestSubjects = [...state.subjects]
    .filter((s) => s.topics.length > 0)
    .map((s) => ({
      id: s.id,
      name: s.name,
      color: s.color,
      score: getSubjectWeaknessScore(s),
      incomplete: s.topics.filter((t) => !t.completed).length,
      lowConfidence: s.topics.filter((t) => t.confidence <= 2).length,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)

  const mostSkipped = topics
    .filter((t) => t.skipCount > 0)
    .sort((a, b) => b.skipCount - a.skipCount)
    .slice(0, 8)
    .map((t) => ({
      id: t.id,
      name: t.name,
      subject: t.subjectName,
      skipCount: t.skipCount,
    }))

  const lowScoring = topics
    .filter((t) => t.scores.length > 0)
    .map((t) => ({
      id: t.id,
      name: t.name,
      subject: t.subjectName,
      avgScore: Math.round(
        t.scores.reduce((a, b) => a + b, 0) / t.scores.length
      ),
    }))
    .filter((t) => t.avgScore < 70)
    .sort((a, b) => a.avgScore - b.avgScore)
    .slice(0, 8)

  return { overdueRevisions, weakestSubjects, mostSkipped, lowScoring }
}

import type { AppState } from '@/types'
import { formatDate } from './utils'

const STORAGE_KEY = 'revizor-app-state'

function defaultExamDate(): string {
  const d = new Date()
  d.setMonth(d.getMonth() + 6)
  return formatDate(d)
}

export const defaultState: AppState = {
  subjects: [],
  mockTests: [],
  settings: {
    examDate: defaultExamDate(),
    dailyStudyHours: 6,
    theme: 'system',
    examName: 'Government Competitive Exam',
  },
  studyLogs: [],
  streak: { current: 0, longest: 0, lastStudyDate: '' },
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultState
    const parsed = JSON.parse(raw) as AppState
    return { ...defaultState, ...parsed, settings: { ...defaultState.settings, ...parsed.settings } }
  } catch {
    return defaultState
  }
}

export function saveState(state: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

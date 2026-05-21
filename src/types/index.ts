export type Difficulty = 'easy' | 'medium' | 'hard'
export type Confidence = 1 | 2 | 3 | 4 | 5
export type ThemeMode = 'light' | 'dark' | 'system'

export interface RevisionRecord {
  stage: number
  date: string
  accuracy?: number
}

export interface Topic {
  id: string
  subjectId: string
  name: string
  difficulty: Difficulty
  estimatedMinutes: number
  confidence: Confidence
  completed: boolean
  revisionStage: number
  lastStudiedAt?: string
  nextRevisionAt?: string
  revisionHistory: RevisionRecord[]
  skipCount: number
  scores: number[]
  notes?: string
}

export interface Subject {
  id: string
  name: string
  color: string
  topics: Topic[]
}

export interface MockTest {
  id: string
  date: string
  name: string
  score: number
  maxScore: number
  accuracy: number
  mistakes: string
  timeTakenMinutes: number
}

export interface StudyLog {
  date: string
  minutesStudied: number
  topicsCompleted: number
  revisionsDone: number
}

export interface AppSettings {
  examDate: string
  dailyStudyHours: number
  theme: ThemeMode
  examName: string
}

export interface StreakData {
  current: number
  longest: number
  lastStudyDate: string
}

export interface AppState {
  subjects: Subject[]
  mockTests: MockTest[]
  settings: AppSettings
  studyLogs: StudyLog[]
  streak: StreakData
}

export const REVISION_INTERVALS = [1, 3, 7, 14, 30] as const

export const SUBJECT_COLORS = [
  '#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444',
  '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#64748b',
]

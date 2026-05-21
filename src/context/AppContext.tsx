import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { AppState, AppSettings, MockTest, Topic } from '@/types'
import { SUBJECT_COLORS } from '@/types'
import { loadState, saveState } from '@/lib/storage'
import { completeRevision, startRevisionSchedule } from '@/lib/spaced-repetition'
import { formatDate, generateId } from '@/lib/utils'
import { notifyRevisionsDue, requestNotificationPermission } from '@/lib/notifications'

interface AppContextValue {
  state: AppState
  updateSettings: (settings: Partial<AppSettings>) => void
  addSubject: (name: string) => void
  updateSubject: (id: string, name: string, color?: string) => void
  deleteSubject: (id: string) => void
  addTopic: (subjectId: string, data: Omit<Topic, 'id' | 'subjectId' | 'revisionHistory' | 'skipCount' | 'scores' | 'revisionStage' | 'completed'>) => void
  updateTopic: (subjectId: string, topicId: string, data: Partial<Topic>) => void
  deleteTopic: (subjectId: string, topicId: string) => void
  markTopicComplete: (subjectId: string, topicId: string, studyMinutes?: number) => void
  completeTopicRevision: (
    subjectId: string,
    topicId: string,
    accuracy?: number,
    studyMinutes?: number
  ) => void
  skipTopic: (subjectId: string, topicId: string) => void
  addMockTest: (test: Omit<MockTest, 'id'>) => void
  deleteMockTest: (id: string) => void
  logStudyActivity: (minutes: number, topicsCompleted?: number, revisionsDone?: number) => void
}

const AppContext = createContext<AppContextValue | null>(null)

function updateStreak(state: AppState): AppState['streak'] {
  const today = formatDate(new Date())
  const { streak } = state
  if (streak.lastStudyDate === today) return streak

  const yesterday = formatDate(new Date(Date.now() - 86400000))
  const continued = streak.lastStudyDate === yesterday
  const current = continued ? streak.current + 1 : 1
  return {
    current,
    longest: Math.max(streak.longest, current),
    lastStudyDate: today,
  }
}

function upsertStudyLog(
  logs: AppState['studyLogs'],
  minutes: number,
  topicsCompleted: number,
  revisionsDone: number
): AppState['studyLogs'] {
  const today = formatDate(new Date())
  const existing = logs.find((l) => l.date === today)
  if (existing) {
    return logs.map((l) =>
      l.date === today
        ? {
            ...l,
            minutesStudied: l.minutesStudied + minutes,
            topicsCompleted: l.topicsCompleted + topicsCompleted,
            revisionsDone: l.revisionsDone + revisionsDone,
          }
        : l
    )
  }
  return [...logs, { date: today, minutesStudied: minutes, topicsCompleted, revisionsDone }]
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadState)

  useEffect(() => {
    saveState(state)
  }, [state])

  useEffect(() => {
    requestNotificationPermission()
    notifyRevisionsDue(state)
  }, [state])

  const set = useCallback((updater: (s: AppState) => AppState) => {
    setState((prev) => updater(prev))
  }, [])

  const updateSettings = useCallback((settings: Partial<AppSettings>) => {
    set((s) => ({ ...s, settings: { ...s.settings, ...settings } }))
  }, [set])

  const addSubject = useCallback((name: string) => {
    set((s) => ({
      ...s,
      subjects: [
        ...s.subjects,
        {
          id: generateId(),
          name,
          color: SUBJECT_COLORS[s.subjects.length % SUBJECT_COLORS.length],
          topics: [],
        },
      ],
    }))
  }, [set])

  const updateSubject = useCallback((id: string, name: string, color?: string) => {
    set((s) => ({
      ...s,
      subjects: s.subjects.map((sub) =>
        sub.id === id ? { ...sub, name, ...(color ? { color } : {}) } : sub
      ),
    }))
  }, [set])

  const deleteSubject = useCallback((id: string) => {
    set((s) => ({ ...s, subjects: s.subjects.filter((sub) => sub.id !== id) }))
  }, [set])

  const mapSubjectTopics = useCallback(
    (subjectId: string, fn: (topics: Topic[]) => Topic[]) => {
      set((s) => ({
        ...s,
        subjects: s.subjects.map((sub) =>
          sub.id === subjectId ? { ...sub, topics: fn(sub.topics) } : sub
        ),
      }))
    },
    [set]
  )

  const addTopic = useCallback(
    (
      subjectId: string,
      data: Omit<
        Topic,
        'id' | 'subjectId' | 'revisionHistory' | 'skipCount' | 'scores' | 'revisionStage' | 'completed'
      >
    ) => {
      const topic: Topic = {
        ...data,
        id: generateId(),
        subjectId,
        completed: false,
        revisionStage: 0,
        revisionHistory: [],
        skipCount: 0,
        scores: [],
      }
      mapSubjectTopics(subjectId, (topics) => [...topics, topic])
    },
    [mapSubjectTopics]
  )

  const updateTopic = useCallback(
    (subjectId: string, topicId: string, data: Partial<Topic>) => {
      mapSubjectTopics(subjectId, (topics) =>
        topics.map((t) => (t.id === topicId ? { ...t, ...data } : t))
      )
    },
    [mapSubjectTopics]
  )

  const deleteTopic = useCallback(
    (subjectId: string, topicId: string) => {
      mapSubjectTopics(subjectId, (topics) => topics.filter((t) => t.id !== topicId))
    },
    [mapSubjectTopics]
  )

  const markTopicComplete = useCallback(
    (subjectId: string, topicId: string, studyMinutes = 30) => {
      set((s) => {
        const subjects = s.subjects.map((sub) =>
          sub.id === subjectId
            ? {
                ...sub,
                topics: sub.topics.map((t) =>
                  t.id === topicId ? startRevisionSchedule(t) : t
                ),
              }
            : sub
        )
        return {
          ...s,
          subjects,
          streak: updateStreak(s),
          studyLogs: upsertStudyLog(s.studyLogs, studyMinutes, 1, 0),
        }
      })
    },
    [set]
  )

  const completeTopicRevision = useCallback(
    (subjectId: string, topicId: string, accuracy?: number, studyMinutes = 25) => {
      set((s) => {
        const subjects = s.subjects.map((sub) =>
          sub.id === subjectId
            ? {
                ...sub,
                topics: sub.topics.map((t) =>
                  t.id === topicId ? completeRevision(t, accuracy) : t
                ),
              }
            : sub
        )
        return {
          ...s,
          subjects,
          streak: updateStreak(s),
          studyLogs: upsertStudyLog(s.studyLogs, studyMinutes, 0, 1),
        }
      })
    },
    [set]
  )

  const skipTopic = useCallback(
    (subjectId: string, topicId: string) => {
      mapSubjectTopics(subjectId, (topics) =>
        topics.map((t) => (t.id === topicId ? { ...t, skipCount: t.skipCount + 1 } : t))
      )
    },
    [mapSubjectTopics]
  )

  const addMockTest = useCallback((test: Omit<MockTest, 'id'>) => {
    set((s) => ({
      ...s,
      mockTests: [...s.mockTests, { ...test, id: generateId() }],
      streak: updateStreak(s),
      studyLogs: upsertStudyLog(s.studyLogs, test.timeTakenMinutes, 0, 0),
    }))
  }, [set])

  const deleteMockTest = useCallback((id: string) => {
    set((s) => ({ ...s, mockTests: s.mockTests.filter((m) => m.id !== id) }))
  }, [set])

  const logStudyActivity = useCallback(
    (minutes: number, topicsCompleted = 0, revisionsDone = 0) => {
      set((s) => ({
        ...s,
        streak: updateStreak(s),
        studyLogs: upsertStudyLog(s.studyLogs, minutes, topicsCompleted, revisionsDone),
      }))
    },
    [set]
  )

  const value = useMemo(
    () => ({
      state,
      updateSettings,
      addSubject,
      updateSubject,
      deleteSubject,
      addTopic,
      updateTopic,
      deleteTopic,
      markTopicComplete,
      completeTopicRevision,
      skipTopic,
      addMockTest,
      deleteMockTest,
      logStudyActivity,
    }),
    [
      state,
      updateSettings,
      addSubject,
      updateSubject,
      deleteSubject,
      addTopic,
      updateTopic,
      deleteTopic,
      markTopicComplete,
      completeTopicRevision,
      skipTopic,
      addMockTest,
      deleteMockTest,
      logStudyActivity,
    ]
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}

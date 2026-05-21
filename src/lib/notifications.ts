import type { AppState } from '@/types'
import { getAllTopics } from './analytics'
import { isRevisionDue } from './spaced-repetition'
import { formatDate } from './utils'

export function requestNotificationPermission(): void {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission()
  }
}

export function notifyRevisionsDue(state: AppState): void {
  if (!('Notification' in window) || Notification.permission !== 'granted') return

  const today = formatDate(new Date())
  const due = getAllTopics(state).filter((t) => isRevisionDue(t, today))
  if (due.length === 0) return

  const key = `revizor-notified-${today}`
  if (sessionStorage.getItem(key)) return
  sessionStorage.setItem(key, '1')

  new Notification('Revizor — Revisions due', {
    body: `${due.length} topic${due.length > 1 ? 's' : ''} need revision today. Stay on track!`,
    icon: '/favicon.svg',
  })
}

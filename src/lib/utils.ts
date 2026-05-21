import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateId(): string {
  return crypto.randomUUID()
}

export function formatDate(d: Date): string {
  return d.toISOString().split('T')[0]
}

export function parseDate(str: string): Date {
  const [y, m, day] = str.split('-').map(Number)
  return new Date(y, m - 1, day)
}

export function daysBetween(a: string, b: string): number {
  const ms = parseDate(b).getTime() - parseDate(a).getTime()
  return Math.round(ms / (1000 * 60 * 60 * 24))
}

export function isToday(dateStr: string): boolean {
  return dateStr === formatDate(new Date())
}

export function isPast(dateStr: string): boolean {
  return parseDate(dateStr) < new Date(new Date().setHours(0, 0, 0, 0))
}

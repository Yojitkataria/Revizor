import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  BookOpen,
  CalendarDays,
  BarChart3,
  AlertTriangle,
  ClipboardList,
  Sparkles,
  Moon,
  Sun,
  Monitor,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useTheme } from '@/hooks/useTheme'
import { Button } from '@/components/ui/button'
import { useApp } from '@/context/AppContext'
import { getExamCountdown } from '@/lib/planner'

const nav = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/subjects', icon: BookOpen, label: 'Subjects' },
  { to: '/planner', icon: CalendarDays, label: 'Planner' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/weaknesses', icon: AlertTriangle, label: 'Weaknesses' },
  { to: '/mocks', icon: ClipboardList, label: 'Mock Tests' },
]

export function Sidebar({ onOpenAi }: { onOpenAi: () => void }) {
  const { theme, toggle } = useTheme()
  const { state } = useApp()
  const countdown = getExamCountdown(state.settings.examDate)

  const ThemeIcon = theme === 'dark' ? Moon : theme === 'light' ? Sun : Monitor

  return (
    <aside className="hidden lg:flex w-64 flex-col border-r bg-sidebar text-sidebar-foreground shrink-0">
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm">
            R
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">Revizor</h1>
            <p className="text-xs text-muted-foreground">Syllabus mastery</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {nav.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-sidebar-accent hover:text-foreground'
              )
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 space-y-3 border-t border-sidebar-border">
        <div className="rounded-lg bg-primary/10 p-3 text-center animate-fade-in">
          <p className="text-xs text-muted-foreground uppercase tracking-wider">Exam countdown</p>
          <p className="text-2xl font-bold text-primary mt-1">{countdown.days}</p>
          <p className="text-xs text-muted-foreground">{countdown.label}</p>
        </div>
        <Button variant="outline" className="w-full gap-2" onClick={onOpenAi}>
          <Sparkles className="h-4 w-4" />
          AI Assistant
        </Button>
        <Button variant="ghost" size="sm" className="w-full gap-2" onClick={toggle}>
          <ThemeIcon className="h-4 w-4" />
          {theme === 'system' ? 'System theme' : theme === 'dark' ? 'Dark mode' : 'Light mode'}
        </Button>
      </div>
    </aside>
  )
}

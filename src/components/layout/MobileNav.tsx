import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  BookOpen,
  CalendarDays,
  BarChart3,
  AlertTriangle,
  ClipboardList,
  Sparkles,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const items = [
  { to: '/', icon: LayoutDashboard, end: true },
  { to: '/subjects', icon: BookOpen },
  { to: '/planner', icon: CalendarDays },
  { to: '/analytics', icon: BarChart3 },
  { to: '/weaknesses', icon: AlertTriangle },
  { to: '/mocks', icon: ClipboardList },
]

export function MobileNav({ onOpenAi }: { onOpenAi: () => void }) {
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t bg-background/95 backdrop-blur flex justify-around py-2 px-2 safe-area-pb">
      {items.map(({ to, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            cn('p-2 rounded-lg', isActive ? 'text-primary' : 'text-muted-foreground')
          }
        >
          <Icon className="h-5 w-5" />
        </NavLink>
      ))}
      <button type="button" onClick={onOpenAi} className="p-2 text-muted-foreground">
        <Sparkles className="h-5 w-5" />
      </button>
    </nav>
  )
}

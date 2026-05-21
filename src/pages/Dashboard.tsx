import { Link } from 'react-router-dom'
import {
  BookOpen,
  Layers,
  CheckCircle2,
  Clock,
  Flame,
  Target,
  ArrowRight,
  Bell,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { getStats } from '@/lib/analytics'
import { getAllTopics } from '@/lib/analytics'
import { isRevisionDue } from '@/lib/spaced-repetition'
import { formatDate } from '@/lib/utils'
import { getExamCountdown } from '@/lib/planner'
import { StatCard } from '@/components/layout/StatCard'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'

export function Dashboard() {
  const { state } = useApp()
  const stats = getStats(state)
  const today = formatDate(new Date())
  const dueTopics = getAllTopics(state).filter((t) => isRevisionDue(t, today))
  const countdown = getExamCountdown(state.settings.examDate)

  const motivational =
    stats.streak >= 7
      ? 'Elite consistency — you are exam-ready material.'
      : stats.streak >= 3
        ? 'Strong momentum. Keep the streak alive!'
        : stats.dueToday > 0
          ? 'Revisions due — discipline wins selections.'
          : 'Start today. Small steps compound into rank.'

  return (
    <div className="space-y-6 animate-fade-in pb-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {state.settings.examName} · {countdown.date}
          </p>
        </div>
        <Card className="sm:min-w-[200px] border-primary/20 bg-primary/5">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="text-center">
              <p className="text-3xl font-bold text-primary tabular-nums">{countdown.days}</p>
              <p className="text-xs text-muted-foreground">days to exam</p>
            </div>
            <div className="h-10 w-px bg-border" />
            <p className="text-sm font-medium">{motivational}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        <StatCard title="Subjects" value={stats.totalSubjects} icon={BookOpen} />
        <StatCard title="Topics" value={stats.totalTopics} icon={Layers} />
        <StatCard
          title="Completed"
          value={stats.completedTopics}
          subtitle={stats.totalTopics ? `${Math.round((stats.completedTopics / stats.totalTopics) * 100)}%` : undefined}
          icon={CheckCircle2}
          accent="bg-emerald-500/10 text-emerald-600"
        />
        <StatCard
          title="Due today"
          value={stats.dueToday}
          icon={Clock}
          accent={stats.dueToday > 0 ? 'bg-amber-500/10 text-amber-600' : undefined}
        />
        <StatCard
          title="Streak"
          value={`${stats.streak}d`}
          subtitle={`Best: ${stats.longestStreak}d`}
          icon={Flame}
          accent="bg-orange-500/10 text-orange-600"
        />
        <StatCard
          title="Readiness"
          value={`${stats.readiness}%`}
          icon={Target}
          accent="bg-primary/10 text-primary"
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Exam readiness</CardTitle>
            <Badge variant={stats.readiness >= 70 ? 'success' : 'warning'}>
              {stats.readiness >= 70 ? 'On track' : 'Building'}
            </Badge>
          </CardHeader>
          <CardContent>
            <Progress value={stats.readiness} className="h-3" />
            <p className="text-xs text-muted-foreground mt-3">
              Based on completion, revision stages, and confidence levels across all topics.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Revisions due today
            </CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/planner">
                Planner <ArrowRight className="h-3 w-3 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {dueTopics.length === 0 ? (
              <p className="text-sm text-muted-foreground">No revisions scheduled for today.</p>
            ) : (
              <ul className="space-y-2 max-h-40 overflow-y-auto">
                {dueTopics.slice(0, 6).map((t) => (
                  <li
                    key={t.id}
                    className="flex items-center justify-between text-sm py-1.5 border-b border-border/50 last:border-0"
                  >
                    <span>
                      <span className="font-medium">{t.name}</span>
                      <span className="text-muted-foreground ml-2">{t.subjectName}</span>
                    </span>
                    <Badge variant="outline">R{t.revisionStage + 1}</Badge>
                  </li>
                ))}
              </ul>
            )}
            {stats.overdue > 0 && (
              <p className="text-xs text-destructive mt-2">
                {stats.overdue} overdue revision{stats.overdue > 1 ? 's' : ''} — check Weaknesses
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid sm:grid-cols-3 gap-3">
        {[
          { to: '/subjects', label: 'Manage syllabus', desc: 'Add subjects & topics' },
          { to: '/planner', label: 'Daily plan', desc: 'Auto-generated schedule' },
          { to: '/mocks', label: 'Mock tests', desc: 'Track scores & trends' },
        ].map((item) => (
          <Link key={item.to} to={item.to}>
            <Card className="hover:border-primary/40 transition-colors h-full">
              <CardContent className="p-4">
                <p className="font-medium">{item.label}</p>
                <p className="text-xs text-muted-foreground mt-1">{item.desc}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}

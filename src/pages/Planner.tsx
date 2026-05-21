import { useState } from 'react'
import { Calendar, Clock, Settings2, SkipForward } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { generateDailyPlan, getExamCountdown } from '@/lib/planner'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

const typeColors: Record<string, 'default' | 'destructive' | 'warning' | 'success'> = {
  catchup: 'destructive',
  revision: 'warning',
  weak: 'default',
  new: 'success',
}

export function Planner() {
  const { state, updateSettings, skipTopic, logStudyActivity } = useApp()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const plan = generateDailyPlan(state)
  const countdown = getExamCountdown(state.settings.examDate)
  const totalMinutes = plan.reduce((s, p) => s + p.minutes, 0)

  const findSubjectId = (topicId: string) => {
    for (const s of state.subjects) {
      if (s.topics.some((t) => t.id === topicId)) return s.id
    }
    return ''
  }

  return (
    <div className="space-y-6 animate-fade-in pb-4">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Daily Planner</h1>
          <p className="text-sm text-muted-foreground">
            Auto-generated from exam date, hours, weak subjects & pending work
          </p>
        </div>
        <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="gap-2">
              <Settings2 className="h-4 w-4" /> Plan settings
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Planner settings</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div>
                <Label>Exam date</Label>
                <Input
                  type="date"
                  value={state.settings.examDate}
                  onChange={(e) => updateSettings({ examDate: e.target.value })}
                />
              </div>
              <div>
                <Label>Daily study hours</Label>
                <Input
                  type="number"
                  min={1}
                  max={16}
                  value={state.settings.dailyStudyHours}
                  onChange={(e) =>
                    updateSettings({ dailyStudyHours: Number(e.target.value) })
                  }
                />
              </div>
              <div>
                <Label>Exam name</Label>
                <Input
                  value={state.settings.examName}
                  onChange={(e) => updateSettings({ examName: e.target.value })}
                />
              </div>
              <Button onClick={() => setSettingsOpen(false)}>Save</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid sm:grid-cols-3 gap-3">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Calendar className="h-8 w-8 text-primary opacity-80" />
            <div>
              <p className="text-xs text-muted-foreground">Exam in</p>
              <p className="text-xl font-bold">{countdown.days} days</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Clock className="h-8 w-8 text-primary opacity-80" />
            <div>
              <p className="text-xs text-muted-foreground">Available today</p>
              <p className="text-xl font-bold">{state.settings.dailyStudyHours}h</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Clock className="h-8 w-8 text-emerald-600 opacity-80" />
            <div>
              <p className="text-xs text-muted-foreground">Planned</p>
              <p className="text-xl font-bold">
                {Math.floor(totalMinutes / 60)}h {totalMinutes % 60}m
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Today&apos;s study plan</CardTitle>
          <CardDescription>
            Priority: overdue → revisions → weak subjects → new topics
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {plan.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">
              Add subjects and topics, or increase daily hours to generate a plan.
            </p>
          ) : (
            plan.map((item, i) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-3 rounded-lg border animate-slide-up"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <div className="flex items-start gap-3">
                  <span className="text-xs font-mono text-muted-foreground w-5 pt-0.5">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-medium text-sm">{item.topicName}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.subjectName} · {item.reason}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={typeColors[item.type]}>{item.type}</Badge>
                  <span className="text-sm tabular-nums">{item.minutes}m</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => skipTopic(findSubjectId(item.topicId), item.topicId)}
                  >
                    <SkipForward className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
          {plan.length > 0 && (
            <Button
              className="w-full mt-4"
              onClick={() => logStudyActivity(totalMinutes, 0, 0)}
            >
              Log planned study time ({totalMinutes} min)
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

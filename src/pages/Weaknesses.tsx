import { AlertTriangle, TrendingDown, SkipForward, Target } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { getWeaknessReport } from '@/lib/weakness'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export function Weaknesses() {
  const { state } = useApp()
  const report = getWeaknessReport(state)

  return (
    <div className="space-y-6 animate-fade-in pb-4">
      <div>
        <h1 className="text-2xl font-bold">Weakness Detection</h1>
        <p className="text-sm text-muted-foreground">
          Focus areas that need immediate attention before the exam
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card className="border-destructive/30">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              Overdue revisions ({report.overdueRevisions.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {report.overdueRevisions.length === 0 ? (
              <p className="text-sm text-muted-foreground">All revisions on schedule.</p>
            ) : (
              <ul className="space-y-2">
                {report.overdueRevisions.map((r) => (
                  <li key={r.id} className="flex justify-between text-sm py-2 border-b last:border-0">
                    <span>
                      <span className="font-medium">{r.name}</span>
                      <span className="text-muted-foreground ml-2">{r.subject}</span>
                    </span>
                    <Badge variant="destructive">{r.daysLate}d late</Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingDown className="h-4 w-4" />
              Weakest subjects
            </CardTitle>
          </CardHeader>
          <CardContent>
            {report.weakestSubjects.length === 0 ? (
              <p className="text-sm text-muted-foreground">Add topics to analyze subjects.</p>
            ) : (
              <ul className="space-y-3">
                {report.weakestSubjects.map((s) => (
                  <li key={s.id} className="flex items-center gap-3">
                    <div
                      className="h-2 flex-1 rounded-full bg-muted overflow-hidden"
                    >
                      <div
                        className="h-full bg-destructive/70 rounded-full"
                        style={{ width: `${Math.min(100, s.score * 30)}%` }}
                      />
                    </div>
                    <div className="min-w-[120px]">
                      <p className="text-sm font-medium">{s.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {s.incomplete} incomplete · {s.lowConfidence} low conf.
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <SkipForward className="h-4 w-4" />
              Most skipped topics
            </CardTitle>
          </CardHeader>
          <CardContent>
            {report.mostSkipped.length === 0 ? (
              <p className="text-sm text-muted-foreground">No skipped topics recorded.</p>
            ) : (
              <ul className="space-y-2">
                {report.mostSkipped.map((t) => (
                  <li key={t.id} className="flex justify-between text-sm">
                    <span>
                      {t.name} <span className="text-muted-foreground">({t.subject})</span>
                    </span>
                    <Badge variant="outline">{t.skipCount} skips</Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Target className="h-4 w-4" />
              Low scoring topics (&lt;70%)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {report.lowScoring.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Log revision accuracy to identify weak topics.
              </p>
            ) : (
              <ul className="space-y-2">
                {report.lowScoring.map((t) => (
                  <li key={t.id} className="flex justify-between text-sm">
                    <span>
                      {t.name} <span className="text-muted-foreground">({t.subject})</span>
                    </span>
                    <Badge variant="destructive">{t.avgScore}% avg</Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <Button asChild variant="outline">
        <Link to="/planner">Open daily planner to fix weaknesses</Link>
      </Button>
    </div>
  )
}

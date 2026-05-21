import { useState } from 'react'
import { Plus, Trash2, TrendingUp } from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts'
import { format, parseISO } from 'date-fns'
import { useApp } from '@/context/AppContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

export function MockTests() {
  const { state, addMockTest, deleteMockTest } = useApp()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    name: '',
    score: 0,
    maxScore: 100,
    accuracy: 0,
    mistakes: '',
    timeTakenMinutes: 60,
  })

  const chartData = [...state.mockTests]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((m) => ({
      date: format(parseISO(m.date), 'MMM d'),
      score: Math.round((m.score / m.maxScore) * 100),
      accuracy: m.accuracy,
      time: m.timeTakenMinutes,
    }))

  const submit = () => {
    if (!form.name.trim()) return
    addMockTest(form)
    setForm({
      date: new Date().toISOString().split('T')[0],
      name: '',
      score: 0,
      maxScore: 100,
      accuracy: 0,
      mistakes: '',
      timeTakenMinutes: 60,
    })
    setOpen(false)
  }

  return (
    <div className="space-y-6 animate-fade-in pb-4">
      <div className="flex justify-between items-start gap-4">
        <div>
          <h1 className="text-2xl font-bold">Mock Test Tracker</h1>
          <p className="text-sm text-muted-foreground">Scores, accuracy, mistakes & time trends</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" /> Add mock
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Record mock test</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Date</Label>
                  <Input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Test name</Label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Full mock #12"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Score</Label>
                  <Input
                    type="number"
                    value={form.score}
                    onChange={(e) => setForm({ ...form, score: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <Label>Max score</Label>
                  <Input
                    type="number"
                    value={form.maxScore}
                    onChange={(e) => setForm({ ...form, maxScore: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Accuracy %</Label>
                  <Input
                    type="number"
                    value={form.accuracy}
                    onChange={(e) => setForm({ ...form, accuracy: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <Label>Time (minutes)</Label>
                  <Input
                    type="number"
                    value={form.timeTakenMinutes}
                    onChange={(e) =>
                      setForm({ ...form, timeTakenMinutes: Number(e.target.value) })
                    }
                  />
                </div>
              </div>
              <div>
                <Label>Mistakes / notes</Label>
                <Textarea
                  value={form.mistakes}
                  onChange={(e) => setForm({ ...form, mistakes: e.target.value })}
                  placeholder="Weak areas, silly mistakes..."
                />
              </div>
              <Button onClick={submit}>Save mock test</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {chartData.length > 0 && (
        <div className="grid lg:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="h-4 w-4" /> Score trend (%)
              </CardTitle>
            </CardHeader>
            <CardContent className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Line type="monotone" dataKey="score" stroke="var(--color-chart-1)" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Accuracy & time</CardTitle>
            </CardHeader>
            <CardContent className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Bar yAxisId="left" dataKey="accuracy" fill="var(--color-chart-2)" name="Accuracy %" />
                  <Bar yAxisId="right" dataKey="time" fill="var(--color-chart-3)" name="Minutes" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">All mock tests</CardTitle>
        </CardHeader>
        <CardContent>
          {state.mockTests.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">
              No mock tests recorded. Add your first mock to track improvement.
            </p>
          ) : (
            <div className="space-y-3">
              {[...state.mockTests]
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 p-4 rounded-lg border"
                  >
                    <div>
                      <p className="font-medium">{m.name}</p>
                      <p className="text-xs text-muted-foreground">{m.date}</p>
                      <p className="text-sm mt-2">
                        Score: {m.score}/{m.maxScore} · Accuracy: {m.accuracy}% · Time:{' '}
                        {m.timeTakenMinutes}m
                      </p>
                      {m.mistakes && (
                        <p className="text-sm text-muted-foreground mt-1">{m.mistakes}</p>
                      )}
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => deleteMockTest(m.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

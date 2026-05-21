import { useState } from 'react'
import { Plus, Pencil, Trash2, ChevronDown, ChevronRight, Check, RotateCcw } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import type { Confidence, Difficulty, Topic } from '@/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { getRevisionLabel } from '@/lib/spaced-repetition'
import { StudyTimerControls } from '@/components/study/StudyTimerControls'
import { useStudyTimer } from '@/context/StudyTimerContext'

const emptyTopic = {
  name: '',
  difficulty: 'medium' as Difficulty,
  estimatedMinutes: 45,
  confidence: 3 as Confidence,
  notes: '',
}

export function Subjects() {
  const {
    state,
    addSubject,
    updateSubject,
    deleteSubject,
    addTopic,
    updateTopic,
    deleteTopic,
    markTopicComplete,
    completeTopicRevision,
  } = useApp()

  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const [subjectName, setSubjectName] = useState('')
  const [editSubject, setEditSubject] = useState<{ id: string; name: string } | null>(null)
  const [topicForm, setTopicForm] = useState<{
    subjectId: string
    topicId?: string
    data: typeof emptyTopic
  } | null>(null)
  const [accuracy, setAccuracy] = useState(80)

  const toggle = (id: string) =>
    setExpanded((e) => ({ ...e, [id]: !e[id] }))

  const saveTopic = () => {
    if (!topicForm) return
    const { subjectId, topicId, data } = topicForm
    if (topicId) {
      updateTopic(subjectId, topicId, data)
    } else {
      addTopic(subjectId, {
        name: data.name,
        difficulty: data.difficulty,
        estimatedMinutes: data.estimatedMinutes,
        confidence: data.confidence,
        notes: data.notes,
      })
    }
    setTopicForm(null)
  }

  return (
    <div className="space-y-6 animate-fade-in pb-4">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Subjects</h1>
          <p className="text-sm text-muted-foreground">Manage syllabus, topics, and revision schedule</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" /> Add subject
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New subject</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div>
                <Label>Subject name</Label>
                <Input
                  value={subjectName}
                  onChange={(e) => setSubjectName(e.target.value)}
                  placeholder="e.g. Indian Polity"
                />
              </div>
              <Button
                onClick={() => {
                  if (subjectName.trim()) {
                    addSubject(subjectName.trim())
                    setSubjectName('')
                  }
                }}
              >
                Create
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {state.subjects.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center text-muted-foreground">
            <p>No subjects yet. Add your first subject to begin tracking.</p>
          </CardContent>
        </Card>
      ) : (
        state.subjects.map((subject) => (
          <Card key={subject.id} className="overflow-hidden">
            <CardHeader
              className="cursor-pointer"
              onClick={() => toggle(subject.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {expanded[subject.id] ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: subject.color }}
                  />
                  <CardTitle className="text-base">{subject.name}</CardTitle>
                  <Badge variant="secondary">{subject.topics.length} topics</Badge>
                </div>
                <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setEditSubject({ id: subject.id, name: subject.name })}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteSubject(subject.id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setTopicForm({ subjectId: subject.id, data: { ...emptyTopic } })
                    }
                  >
                    <Plus className="h-3 w-3 mr-1" /> Topic
                  </Button>
                </div>
              </div>
            </CardHeader>
            {expanded[subject.id] && (
              <CardContent className="pt-0 space-y-2">
                {subject.topics.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4">No topics in this subject.</p>
                ) : (
                  subject.topics.map((topic) => (
                    <TopicRow
                      key={topic.id}
                      subjectId={subject.id}
                      topic={topic}
                      onEdit={() =>
                        setTopicForm({
                          subjectId: subject.id,
                          topicId: topic.id,
                          data: {
                            name: topic.name,
                            difficulty: topic.difficulty,
                            estimatedMinutes: topic.estimatedMinutes,
                            confidence: topic.confidence,
                            notes: topic.notes ?? '',
                          },
                        })
                      }
                      onDelete={() => deleteTopic(subject.id, topic.id)}
                      onComplete={() => markTopicComplete(subject.id, topic.id)}
                      onRevision={() => completeTopicRevision(subject.id, topic.id, accuracy)}
                      accuracy={accuracy}
                      onAccuracyChange={setAccuracy}
                    />
                  ))
                )}
              </CardContent>
            )}
          </Card>
        ))
      )}

      <Dialog open={!!editSubject} onOpenChange={() => setEditSubject(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit subject</DialogTitle>
          </DialogHeader>
          {editSubject && (
            <div className="space-y-4">
              <Input
                value={editSubject.name}
                onChange={(e) =>
                  setEditSubject({ ...editSubject, name: e.target.value })
                }
              />
              <Button
                onClick={() => {
                  updateSubject(editSubject.id, editSubject.name)
                  setEditSubject(null)
                }}
              >
                Save
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!topicForm} onOpenChange={() => setTopicForm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{topicForm?.topicId ? 'Edit topic' : 'Add topic'}</DialogTitle>
          </DialogHeader>
          {topicForm && (
            <div className="space-y-4">
              <div>
                <Label>Name</Label>
                <Input
                  value={topicForm.data.name}
                  onChange={(e) =>
                    setTopicForm({
                      ...topicForm,
                      data: { ...topicForm.data, name: e.target.value },
                    })
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Difficulty</Label>
                  <Select
                    value={topicForm.data.difficulty}
                    onValueChange={(v) =>
                      setTopicForm({
                        ...topicForm,
                        data: { ...topicForm.data, difficulty: v as Difficulty },
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="easy">Easy</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="hard">Hard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Est. minutes</Label>
                  <Input
                    type="number"
                    value={topicForm.data.estimatedMinutes}
                    onChange={(e) =>
                      setTopicForm({
                        ...topicForm,
                        data: {
                          ...topicForm.data,
                          estimatedMinutes: Number(e.target.value),
                        },
                      })
                    }
                  />
                </div>
              </div>
              <div>
                <Label>Confidence (1-5)</Label>
                <Input
                  type="number"
                  min={1}
                  max={5}
                  value={topicForm.data.confidence}
                  onChange={(e) =>
                    setTopicForm({
                      ...topicForm,
                      data: {
                        ...topicForm.data,
                        confidence: Math.min(5, Math.max(1, Number(e.target.value))) as Confidence,
                      },
                    })
                  }
                />
              </div>
              <div>
                <Label>Notes</Label>
                <Textarea
                  value={topicForm.data.notes}
                  onChange={(e) =>
                    setTopicForm({
                      ...topicForm,
                      data: { ...topicForm.data, notes: e.target.value },
                    })
                  }
                />
              </div>
              <Button onClick={saveTopic}>Save topic</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function TopicRow({
  subjectId,
  topic,
  onEdit,
  onDelete,
  onComplete,
  onRevision,
  accuracy,
  onAccuracyChange,
}: {
  subjectId: string
  topic: Topic
  onEdit: () => void
  onDelete: () => void
  onComplete: () => void
  onRevision: () => void
  accuracy: number
  onAccuracyChange: (n: number) => void
}) {
  const { isActive, stopTimer } = useStudyTimer()

  return (
    <div className="flex flex-col gap-3 p-3 rounded-lg border bg-muted/30">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
        <div>
          <p className="font-medium text-sm">{topic.name}</p>
          <div className="flex flex-wrap gap-1.5 mt-1">
            <Badge variant="outline">{topic.difficulty}</Badge>
            <Badge variant="secondary">{topic.estimatedMinutes}m target</Badge>
            <Badge variant="outline">Conf {topic.confidence}/5</Badge>
            {topic.completed && (
              <Badge variant="success">{getRevisionLabel(topic.revisionStage)}</Badge>
            )}
            {topic.nextRevisionAt && (
              <Badge variant="warning">Next: {topic.nextRevisionAt}</Badge>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1 flex-wrap sm:justify-end">
          {!topic.completed ? (
            <>
              <StudyTimerControls
                subjectId={subjectId}
                topicId={topic.id}
                topicName={topic.name}
                targetMinutes={topic.estimatedMinutes}
                mode="study"
              />
              <Button
                size="sm"
                variant="default"
                onClick={() => {
                  if (isActive(subjectId, topic.id)) stopTimer()
                  onComplete()
                }}
                className="gap-1"
                title="Mark complete manually"
              >
                <Check className="h-3 w-3" /> Complete
              </Button>
            </>
          ) : topic.nextRevisionAt ? (
            <>
              <StudyTimerControls
                subjectId={subjectId}
                topicId={topic.id}
                topicName={topic.name}
                targetMinutes={topic.estimatedMinutes}
                mode="revision"
                accuracy={accuracy}
              />
              <div className="flex items-center gap-1">
                <Input
                  type="number"
                  className="w-14 h-8"
                  min={0}
                  max={100}
                  value={accuracy}
                  onChange={(e) => onAccuracyChange(Number(e.target.value))}
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (isActive(subjectId, topic.id)) stopTimer()
                    onRevision()
                  }}
                  className="gap-1"
                >
                  <RotateCcw className="h-3 w-3" /> Revise
                </Button>
              </div>
            </>
          ) : (
            <Badge variant="success">Mastered</Badge>
          )}
          <Button variant="ghost" size="icon" onClick={onEdit}>
            <Pencil className="h-3 w-3" />
          </Button>
          <Button variant="ghost" size="icon" onClick={onDelete}>
            <Trash2 className="h-3 w-3 text-destructive" />
          </Button>
        </div>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { X, Sparkles, BookOpen, HelpCircle, ListChecks, FileText, Target } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useApp } from '@/context/AppContext'
import { buildAiResponse, type AiAction } from '@/lib/ai-assistant'
import { cn } from '@/lib/utils'

const actions: { id: AiAction; label: string; icon: typeof Sparkles }[] = [
  { id: 'explain', label: 'Explain topic', icon: BookOpen },
  { id: 'mcq', label: 'Generate MCQs', icon: HelpCircle },
  { id: 'quiz', label: 'Quick quiz', icon: ListChecks },
  { id: 'summarize', label: 'Summarize notes', icon: FileText },
  { id: 'priorities', label: 'Revision priorities', icon: Target },
]

export function AiPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state } = useApp()
  const [action, setAction] = useState<AiAction>('priorities')
  const [topicKey, setTopicKey] = useState<string>('')

  const allTopics = state.subjects.flatMap((s) =>
    s.topics.map((t) => ({ key: `${s.id}:${t.id}`, topic: t, subjectName: s.name }))
  )

  const selected = allTopics.find((x) => x.key === topicKey)
  const response = buildAiResponse(
    action,
    selected?.topic ?? null,
    selected?.subjectName ?? '',
    state
  )

  if (!open) return null

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/40 lg:hidden" onClick={onClose} />
      <aside
        className={cn(
          'fixed right-0 top-0 z-50 h-full w-full max-w-md border-l bg-background shadow-2xl flex flex-col transition-transform duration-300',
          open ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">AI Study Assistant</h2>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="p-4 space-y-4 border-b">
          <p className="text-xs text-muted-foreground">
            Offline study coach — templates tailored to your syllabus. No API key required.
          </p>
          {action !== 'priorities' && (
            allTopics.length === 0 ? (
              <p className="text-sm text-muted-foreground">Add topics in Subjects first.</p>
            ) : (
              <Select value={topicKey} onValueChange={setTopicKey}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a topic" />
                </SelectTrigger>
                <SelectContent>
                  {allTopics.map(({ key, topic, subjectName }) => (
                    <SelectItem key={key} value={key}>
                      {subjectName} — {topic.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )
          )}
          <div className="flex flex-wrap gap-2">
            {actions.map(({ id, label, icon: Icon }) => (
              <Button
                key={id}
                variant={action === id ? 'default' : 'outline'}
                size="sm"
                className="gap-1"
                onClick={() => setAction(id)}
              >
                <Icon className="h-3 w-3" />
                {label}
              </Button>
            ))}
          </div>
        </div>

        <ScrollArea className="flex-1 p-4">
          <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap text-sm leading-relaxed">
            {response.split('\n').map((line, i) => {
              if (line.startsWith('## '))
                return (
                  <h3 key={i} className="text-base font-semibold mt-4 mb-2">
                    {line.replace('## ', '')}
                  </h3>
                )
              if (line.startsWith('**') && line.endsWith('**'))
                return (
                  <p key={i} className="font-medium mt-2">
                    {line.replace(/\*\*/g, '')}
                  </p>
                )
              if (line.startsWith('• '))
                return (
                  <p key={i} className="ml-2 text-muted-foreground">
                    {line}
                  </p>
                )
              return line ? <p key={i}>{line}</p> : <br key={i} />
            })}
          </div>
        </ScrollArea>
      </aside>
    </>
  )
}

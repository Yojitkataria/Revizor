import type { AppState, Topic } from '@/types'
import { getAllTopics } from './analytics'
import { isRevisionDue } from './spaced-repetition'
import { formatDate } from './utils'

export type AiAction = 'explain' | 'mcq' | 'quiz' | 'summarize' | 'priorities'

export function buildAiResponse(
  action: AiAction,
  topic: Topic | null,
  subjectName: string,
  state: AppState
): string {
  const today = formatDate(new Date())

  switch (action) {
    case 'explain':
      if (!topic) return 'Select a topic first to get an explanation.'
      return `## ${topic.name} (${subjectName})

**Difficulty:** ${topic.difficulty} | **Confidence:** ${topic.confidence}/5

### Core concepts
Break ${topic.name} into 3 layers: definitions → applications → exam traps.

### Study approach
1. Read NCERT/standard reference for fundamentals (20 min)
2. Solve 10 previous-year MCQs (15 min)
3. Note exceptions and mnemonics in your revision sheet

### Exam tip
Government exams often test ${topic.name} through assertion-reason and match-the-following formats. Revise fact tables weekly.

*Connect this topic to related chapters in ${subjectName} for integrated revision.*`

    case 'mcq':
      if (!topic) return 'Select a topic to generate practice MCQs.'
      return `## MCQs — ${topic.name}

**Q1.** Which statement about ${topic.name} is MOST accurate for competitive exams?
- A) Simplified definition (trap)
- B) Correct nuanced definition ✓
- C) Common misconception
- D) Outdated fact

**Q2.** Application-based: A scenario tests ${topic.name} — identify the governing principle.

**Q3.** Match-the-following: Pair key terms with definitions.

**Q4.** Assertion-Reason: Assert ${topic.name} property — evaluate both statements.

**Q5.** Data/fact recall: Specific number/date associated with ${topic.name}.

*Attempt without notes, then verify against your syllabus.*`

    case 'quiz':
      if (!topic) return 'Select a topic for a quick quiz.'
      return `## 5-Minute Quiz — ${topic.name}

1. Define the topic in one sentence.
2. List 3 facts frequently asked in exams.
3. One common mistake aspirants make?
4. Link to one current affairs angle (if applicable).
5. Rate your confidence 1-5 after self-check.

**Scoring:** 5/5 = mark revision complete | 3-4 = schedule extra practice | <3 = re-study today`

    case 'summarize':
      if (!topic) return 'Select a topic to summarize notes.'
      return `## Notes Summary — ${topic.name}

**Key points**
• Primary concept and definition
• 2-3 sub-topics under ${topic.name}
• Important formulas/rules/dates

**Quick revision card**
| Fact | Detail |
|------|--------|
| Core | ... |
| Exception | ... |
| PYQ trend | Frequently tested |

**Your notes:** ${topic.notes || '_Add notes in topic editor for personalized summaries_'}

*Estimated study: ${topic.estimatedMinutes} min | Stage: Revision ${topic.revisionStage}/5*`

    case 'priorities': {
      const topics = getAllTopics(state)
      const due = topics.filter((t) => isRevisionDue(t, today))
      const lowConf = topics.filter((t) => t.confidence <= 2 && !t.completed)
      const incomplete = topics.filter((t) => !t.completed).slice(0, 5)

      return `## Today's Revision Priorities

**Due today (${due.length})**
${due.slice(0, 5).map((t) => `• ${t.subjectName} → ${t.name}`).join('\n') || '• None — great job!'}

**Low confidence — study first**
${lowConf.slice(0, 5).map((t) => `• ${t.name} (${t.subjectName})`).join('\n') || '• All topics above confidence 2'}

**Incomplete syllabus**
${incomplete.map((t) => `• ${t.name}`).join('\n') || '• Syllabus complete!'}

**Recommendation:** Start with overdue revisions, then weak subjects, then new topics. Target ${state.settings.dailyStudyHours}h today.`
    }
  }
}

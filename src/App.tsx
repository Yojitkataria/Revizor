import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppProvider } from '@/context/AppContext'
import { StudyTimerProvider } from '@/context/StudyTimerContext'
import { AppLayout } from '@/components/layout/AppLayout'
import { Dashboard } from '@/pages/Dashboard'
import { Subjects } from '@/pages/Subjects'
import { Planner } from '@/pages/Planner'
import { Analytics } from '@/pages/Analytics'
import { Weaknesses } from '@/pages/Weaknesses'
import { MockTests } from '@/pages/MockTests'

export default function App() {
  return (
    <AppProvider>
      <StudyTimerProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="subjects" element={<Subjects />} />
            <Route path="planner" element={<Planner />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="weaknesses" element={<Weaknesses />} />
            <Route path="mocks" element={<MockTests />} />
          </Route>
        </Routes>
      </BrowserRouter>
      </StudyTimerProvider>
    </AppProvider>
  )
}

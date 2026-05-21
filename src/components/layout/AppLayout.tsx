import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Toaster } from 'sonner'
import { Sidebar } from './Sidebar'
import { MobileNav } from './MobileNav'
import { AiPanel } from '@/components/ai/AiPanel'

export function AppLayout() {
  const [aiOpen, setAiOpen] = useState(false)

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar onOpenAi={() => setAiOpen(true)} />
      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 p-4 md:p-6 lg:p-8 pb-24 lg:pb-8 max-w-6xl mx-auto w-full">
          <Outlet />
        </main>
        <MobileNav onOpenAi={() => setAiOpen(true)} />
      </div>
      <AiPanel open={aiOpen} onClose={() => setAiOpen(false)} />
      <Toaster position="top-right" richColors />
    </div>
  )
}

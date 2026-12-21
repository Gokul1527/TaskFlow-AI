import { useState } from 'react'
import { TaskFlowProvider } from '@/context/TaskFlowContext'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { Analytics } from '@/pages/Analytics'
import { Assistant } from '@/pages/Assistant'
import { Calendar } from '@/pages/Calendar'
import { Dashboard } from '@/pages/Dashboard'
import { Settings } from '@/pages/Settings'
import { Tasks } from '@/pages/Tasks'

export function App() {
  const [activePage, setActivePage] = useState('dashboard')
  const [assistantPrompt, setAssistantPrompt] = useState('')

  const handleAskAssistant = (prompt) => {
    setAssistantPrompt(prompt)
    setActivePage('assistant')
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return (
          <Dashboard
            onNavigate={setActivePage}
            onAskAssistant={handleAskAssistant}
          />
        )
      case 'tasks':
        return <Tasks />
      case 'calendar':
        return <Calendar />
      case 'assistant':
        return <Assistant initialPrompt={assistantPrompt} />
      case 'analytics':
        return <Analytics />
      case 'settings':
        return <Settings />
      default:
        return (
          <Dashboard
            onNavigate={setActivePage}
            onAskAssistant={handleAskAssistant}
          />
        )
    }
  }

  return (
    <TaskFlowProvider>
      <DashboardLayout activePage={activePage} onNavigate={setActivePage}>
        {renderPage()}
      </DashboardLayout>
    </TaskFlowProvider>
  )
}

export default App

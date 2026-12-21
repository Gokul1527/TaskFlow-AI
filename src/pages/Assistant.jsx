import { ChatInterface } from '@/components/ChatInterface'

export function Assistant({ initialPrompt }) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-slate-900">
          AI Productivity Assistant
        </h2>
        <p className="text-xs text-slate-500">
          Describe your deadlines, classes, or energy levels to generate an actionable plan.
        </p>
      </div>
      <ChatInterface initialPrompt={initialPrompt} />
    </div>
  )
}

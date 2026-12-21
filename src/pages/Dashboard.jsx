import { useMemo, useState } from 'react'
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  ListTodo,
  Plus,
  RefreshCw,
  Sparkles,
  Video,
} from 'lucide-react'
import { CategoryDistributionChart } from '@/components/Charts'
import { StatCard } from '@/components/StatCard'
import { TaskModal } from '@/components/TaskModal'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useTaskFlow } from '@/context/TaskFlowContext'

export function Dashboard({ onNavigate, onAskAssistant }) {
  const {
    tasks,
    timetable,
    events,
    stats,
    loading,
    error,
    retrySync,
    addTask,
    toggleTask,
  } = useTaskFlow()

  const [aiInput, setAiInput] = useState('')
  const [quickAddOpen, setQuickAddOpen] = useState(false)

  const now = new Date()
  const todayIso = now.toISOString().slice(0, 10)
  const todayWeekday = now.toLocaleDateString('en-US', { weekday: 'long' })
  const formattedDate = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  const todaysSchedule = useMemo(() => {
    const classItems = timetable
      .filter((c) => c.day_of_week === todayWeekday)
      .map((c) => ({
        id: `tt-${c.id}`,
        title: c.subject,
        start_time: c.start_time,
        end_time: c.end_time,
        location: c.location || c.faculty || 'Timetable Class',
        kind: 'class',
      }))

    const eventItems = events
      .filter((e) => e.date === todayIso)
      .map((e) => ({
        id: `ev-${e.id}`,
        title: e.title,
        start_time: e.start_time,
        end_time: e.end_time,
        location: e.location || e.event_type,
        kind: e.event_type === 'meeting' ? 'meeting' : 'study',
      }))

    return [...classItems, ...eventItems].sort((a, b) =>
      a.start_time.localeCompare(b.start_time)
    )
  }, [timetable, events, todayWeekday, todayIso])

  const upcomingMeetings = useMemo(
    () =>
      events
        .filter((e) => e.event_type === 'meeting' && e.date >= todayIso)
        .sort((a, b) => `${a.date}${a.start_time}`.localeCompare(`${b.date}${b.start_time}`))
        .slice(0, 3),
    [events, todayIso]
  )

  const upcomingDeadlines = useMemo(
    () =>
      tasks
        .filter((t) => t.status !== 'completed')
        .sort((a, b) => (a.due_date || '9999-99-99').localeCompare(b.due_date || '9999-99-99'))
        .slice(0, 4),
    [tasks]
  )

  const handleAiSubmit = (e) => {
    e.preventDefault()
    if (!aiInput.trim()) return
    onAskAssistant(aiInput.trim())
    setAiInput('')
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          <span>Backend connection error: {error}</span>
          <Button size="sm" variant="outline" onClick={retrySync}>
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </Button>
        </div>
      )}

      {/* Greeting & Quick Add */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium text-slate-500">{formattedDate}</p>
          <h2 className="mt-0.5 text-xl font-semibold tracking-tight text-slate-900">
            TaskFlow Overview
          </h2>
        </div>
        <div className="flex items-center gap-2.5">
          <Button variant="outline" onClick={() => onNavigate('calendar')}>
            <Calendar className="h-4 w-4 text-slate-500" />
            Timetable &amp; Calendar
          </Button>
          <Button variant="primary" onClick={() => setQuickAddOpen(true)}>
            <Plus className="h-4 w-4" />
            Quick Add Task
          </Button>
        </div>
      </div>

      {/* AI Assistant Input Bar */}
      <Card className="border-indigo-900/15 bg-gradient-to-r from-white via-white to-slate-50">
        <CardContent className="p-4">
          <form onSubmit={handleAiSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex flex-1 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-950 text-white">
                <Sparkles className="h-4 w-4 text-teal-400" />
              </div>
              <Input
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                placeholder='Ask Gemini AI: "What classes do I have tomorrow?" or "Plan my day"'
                className="border-slate-200 bg-white"
              />
            </div>
            <Button type="submit" variant="accent" className="shrink-0">
              Ask AI
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Tasks"
          value={loading ? '—' : stats.total}
          subtitle="Stored in SQLite"
          icon={ListTodo}
          accent="slate"
        />
        <StatCard
          title="Completed Tasks"
          value={loading ? '—' : stats.completed}
          trend={loading ? undefined : `${stats.completionRate}%`}
          subtitle="completion rate"
          icon={CheckCircle2}
          accent="teal"
        />
        <StatCard
          title="Pending Tasks"
          value={loading ? '—' : stats.pending}
          subtitle={`${stats.highPriorityPending} high priority`}
          icon={Clock}
          accent="amber"
        />
        <StatCard
          title="Weekly Classes"
          value={loading ? '—' : timetable.length}
          subtitle={`${events.length} scheduled events`}
          icon={AlertCircle}
          accent="navy"
        />
      </div>

      {/* Main Grid: Today's Schedule + Upcoming Deadlines */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Today’s Schedule ({todayWeekday})</CardTitle>
              <CardDescription>Classes from your timetable &amp; today’s events</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('calendar')}>
              Full Week
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {loading ? (
              <p className="text-xs text-slate-500">Loading schedule...</p>
            ) : todaysSchedule.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                No classes or events scheduled for {todayWeekday}. Add entries in Calendar.
              </div>
            ) : (
              todaysSchedule.map((evt) => (
                <div
                  key={evt.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/50 px-4 py-3"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-24 shrink-0 font-mono text-xs font-medium text-slate-600">
                      {evt.start_time} – {evt.end_time}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900">{evt.title}</p>
                      <p className="text-xs text-slate-500">{evt.location}</p>
                    </div>
                  </div>
                  <Badge
                    variant={
                      evt.kind === 'meeting'
                        ? 'navy'
                        : evt.kind === 'study'
                          ? 'teal'
                          : 'blue'
                    }
                  >
                    {evt.kind === 'meeting'
                      ? 'Meeting'
                      : evt.kind === 'study'
                        ? 'Event'
                        : 'Class'}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Pending Deadlines</CardTitle>
              <CardDescription>Click checkbox to complete</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('tasks')}>
              All Tasks
            </Button>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {loading ? (
              <p className="text-xs text-slate-500">Loading tasks...</p>
            ) : upcomingDeadlines.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                No pending tasks. Use Quick Add Task to create one.
              </div>
            ) : (
              upcomingDeadlines.map((task) => (
                <div
                  key={task.id}
                  className="flex items-start gap-2.5 rounded-lg border border-slate-200/80 p-3 hover:bg-slate-50/60"
                >
                  <input
                    type="checkbox"
                    checked={task.status === 'completed'}
                    onChange={() => toggleTask(task.id)}
                    className="mt-1 h-3.5 w-3.5 rounded border-slate-300 accent-teal-600 cursor-pointer"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-slate-900">
                      {task.title}
                    </p>
                    <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500">
                      <span>{task.due_date || 'No deadline'}</span>
                      <span>·</span>
                      <span
                        className={
                          task.priority === 'High'
                            ? 'font-medium text-rose-600'
                            : 'text-slate-500'
                        }
                      >
                        {task.priority}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Grid: Task Subject Distribution + Upcoming Meetings */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <CategoryDistributionChart tasks={tasks} />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Upcoming Meetings</CardTitle>
            <CardDescription>Stored meeting events</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingMeetings.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                No upcoming meetings stored.
              </div>
            ) : (
              upcomingMeetings.map((mtg) => (
                <div
                  key={mtg.id}
                  className="rounded-xl border border-slate-200/80 p-3.5 transition-colors hover:bg-slate-50/60"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-900">{mtg.title}</p>
                    <Video className="h-3.5 w-3.5 shrink-0 text-indigo-800" />
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {mtg.date} · {mtg.start_time} – {mtg.end_time}
                  </p>
                  {mtg.location && (
                    <p className="mt-0.5 text-[11px] font-medium text-teal-700">
                      {mtg.location}
                    </p>
                  )}
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <TaskModal
        open={quickAddOpen}
        onOpenChange={setQuickAddOpen}
        onSubmit={(form) => addTask(form)}
      />
    </div>
  )
}

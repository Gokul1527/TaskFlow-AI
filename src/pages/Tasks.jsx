import { useMemo, useState } from 'react'
import { Loader2, Plus, RefreshCw, Search } from 'lucide-react'
import { TaskCard } from '@/components/TaskCard'
import { TaskModal } from '@/components/TaskModal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Tabs } from '@/components/ui/tabs'
import { useTaskFlow } from '@/context/TaskFlowContext'

export function Tasks() {
  const {
    tasks,
    loading,
    error,
    retrySync,
    globalSearch,
    setGlobalSearch,
    addTask,
    updateTask,
    deleteTask,
    toggleTask,
  } = useTaskFlow()

  const [statusTab, setStatusTab] = useState('all')
  const [subjectFilter, setSubjectFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)

  const subjects = useMemo(() => {
    const unique = Array.from(new Set(tasks.map((t) => t.subject || 'General')))
    return ['All', ...unique]
  }, [tasks])

  const filteredTasks = useMemo(() => {
    const query = globalSearch.trim().toLowerCase()
    return tasks.filter((task) => {
      const isCompleted = task.status === 'completed'
      if (statusTab === 'pending' && isCompleted) return false
      if (statusTab === 'completed' && !isCompleted) return false
      if (subjectFilter !== 'All' && (task.subject || 'General') !== subjectFilter) {
        return false
      }
      if (priorityFilter !== 'All' && task.priority !== priorityFilter) return false
      if (
        query &&
        !task.title.toLowerCase().includes(query) &&
        !(task.description || '').toLowerCase().includes(query)
      ) {
        return false
      }
      return true
    })
  }, [tasks, statusTab, subjectFilter, priorityFilter, globalSearch])

  const counts = useMemo(
    () => ({
      all: tasks.length,
      pending: tasks.filter((t) => t.status !== 'completed').length,
      completed: tasks.filter((t) => t.status === 'completed').length,
    }),
    [tasks]
  )

  const handleOpenAdd = () => {
    setEditingTask(null)
    setModalOpen(true)
  }

  const handleOpenEdit = (task) => {
    setEditingTask(task)
    setModalOpen(true)
  }

  const handleModalSubmit = async (form) => {
    if (editingTask) {
      await updateTask(editingTask.id, form)
    } else {
      await addTask(form)
    }
  }

  return (
    <div className="space-y-5">
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          <span>{error}</span>
          <Button size="sm" variant="outline" onClick={retrySync}>
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </Button>
        </div>
      )}

      {/* Header Row */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">
            Task Workspace
          </h2>
          <p className="text-xs text-slate-500">
            Persisted in SQLite via FastAPI (`/api/tasks`).
          </p>
        </div>
        <Button variant="primary" onClick={handleOpenAdd}>
          <Plus className="h-4 w-4" />
          New Task
        </Button>
      </div>

      {/* Filters & Tabs */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3.5 lg:flex-row lg:items-center lg:justify-between">
        <Tabs
          value={statusTab}
          onValueChange={setStatusTab}
          items={[
            { value: 'all', label: 'All', count: counts.all },
            { value: 'pending', label: 'Pending', count: counts.pending },
            { value: 'completed', label: 'Completed', count: counts.completed },
          ]}
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-56 sm:flex-none">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Filter by title or note..."
              className="pl-8"
            />
          </div>

          <Select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="w-36"
          >
            {subjects.map((sub) => (
              <option key={sub} value={sub}>
                {sub === 'All' ? 'All Subjects' : sub}
              </option>
            ))}
          </Select>

          <Select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="w-36"
          >
            <option value="All">All Priorities</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </Select>
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-2.5">
        {loading ? (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white p-10 text-xs text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading tasks from backend...
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-white p-10 text-center">
            <p className="text-sm font-medium text-slate-700">No tasks found</p>
            <p className="mt-1 text-xs text-slate-500">
              Create your first task using the &ldquo;New Task&rdquo; button above.
            </p>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggle={toggleTask}
              onEdit={handleOpenEdit}
              onDelete={deleteTask}
            />
          ))
        )}
      </div>

      <TaskModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        initialTask={editingTask}
        onSubmit={handleModalSubmit}
      />
    </div>
  )
}

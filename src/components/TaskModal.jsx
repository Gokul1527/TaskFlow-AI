import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Input, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'

const EMPTY_FORM = {
  title: '',
  description: '',
  priority: 'Medium',
  subject: 'Academic',
  due_date: '',
  status: 'pending',
}

function buildInitialForm(initialTask) {
  if (!initialTask) return EMPTY_FORM
  return {
    title: initialTask.title || '',
    description: initialTask.description || '',
    priority: initialTask.priority || 'Medium',
    subject: initialTask.subject || 'Academic',
    due_date: initialTask.due_date || '',
    status: initialTask.status || 'pending',
  }
}

function TaskFormBody({ initialTask, onOpenChange, onSubmit }) {
  const [form, setForm] = useState(() => buildInitialForm(initialTask))
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) return
    setSubmitting(true)
    setFormError(null)
    try {
      await onSubmit(form)
      onOpenChange(false)
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save task')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {formError && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {formError}
        </div>
      )}

      <div>
        <label className="mb-1.5 block text-xs font-medium text-slate-700">
          Task Title
        </label>
        <Input
          required
          placeholder="e.g., Complete DBMS Normalization Worksheet"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-slate-700">
          Description
        </label>
        <Textarea
          placeholder="Add context, deliverables, or study notes..."
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700">
            Priority
          </label>
          <Select
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value })}
          >
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </Select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700">
            Subject / Category
          </label>
          <Input
            placeholder="e.g., Academic, DBMS, Work"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700">
            Due Date (Optional)
          </label>
          <Input
            type="date"
            value={form.due_date}
            onChange={(e) => setForm({ ...form, due_date: e.target.value })}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700">
            Status
          </label>
          <Select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </Select>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={submitting}>
          {submitting ? 'Saving...' : initialTask ? 'Save Changes' : 'Add Task'}
        </Button>
      </div>
    </form>
  )
}

export function TaskModal({ open, onOpenChange, initialTask = null, onSubmit }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={initialTask ? 'Edit Task' : 'Create New Task'}
        description={
          initialTask
            ? 'Update task details, priority, or due date in SQLite.'
            : 'Add a task to your TaskFlow AI database.'
        }
        onClose={() => onOpenChange(false)}
      >
        <TaskFormBody
          key={initialTask?.id || (open ? 'new-open' : 'new-closed')}
          initialTask={initialTask}
          onOpenChange={onOpenChange}
          onSubmit={onSubmit}
        />
      </DialogContent>
    </Dialog>
  )
}

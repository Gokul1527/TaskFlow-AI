import { Calendar, Check, Pencil, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const PRIORITY_VARIANT = {
  High: 'rose',
  Medium: 'amber',
  Low: 'default',
}

export function TaskCard({ task, onToggle, onEdit, onDelete, compact = false }) {
  const isCompleted = task.status === 'completed'

  return (
    <div
      className={cn(
        'group flex items-start justify-between gap-3 rounded-xl border border-slate-200/90 bg-white p-4 transition-all hover:border-slate-300',
        isCompleted && 'bg-slate-50/70'
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <button
          type="button"
          onClick={() => onToggle(task.id)}
          aria-label={isCompleted ? 'Mark task pending' : 'Mark task completed'}
          className={cn(
            'mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-md border transition-colors cursor-pointer',
            isCompleted
              ? 'border-teal-600 bg-teal-600 text-white'
              : 'border-slate-300 bg-white hover:border-indigo-900'
          )}
        >
          {isCompleted && <Check className="h-3 w-3 stroke-[2.5]" />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                'text-sm font-medium text-slate-900',
                isCompleted && 'text-slate-400 line-through'
              )}
            >
              {task.title}
            </span>
            <Badge variant={PRIORITY_VARIANT[task.priority] || 'default'}>
              {task.priority}
            </Badge>
            <Badge variant="navy">{task.subject || 'General'}</Badge>
          </div>

          {!compact && task.description && (
            <p
              className={cn(
                'mt-1 text-xs leading-relaxed text-slate-500',
                isCompleted && 'text-slate-400'
              )}
            >
              {task.description}
            </p>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3 text-slate-400" />
              {task.due_date || 'No deadline'}
            </span>
            <span className="capitalize text-slate-400">
              · {task.status.replace('_', ' ')}
            </span>
          </div>
        </div>
      </div>

      {(onEdit || onDelete) && (
        <div className="flex shrink-0 items-center gap-1 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(task)}
              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              aria-label="Edit task"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(task.id)}
              className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
              aria-label="Delete task"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  )
}

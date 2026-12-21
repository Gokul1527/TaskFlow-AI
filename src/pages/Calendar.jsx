import { useState } from 'react'
import { CalendarPlus, Plus, RefreshCw } from 'lucide-react'
import { CalendarView } from '@/components/CalendarView'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { useTaskFlow } from '@/context/TaskFlowContext'

const DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
]

export function Calendar() {
  const {
    events,
    timetable,
    error,
    retrySync,
    addTimetableEntry,
    deleteTimetableEntry,
    addCalendarEvent,
    deleteCalendarEvent,
  } = useTaskFlow()

  const [classModalOpen, setClassModalOpen] = useState(false)
  const [eventModalOpen, setEventModalOpen] = useState(false)
  const [formError, setFormError] = useState(null)

  const [classForm, setClassForm] = useState({
    day_of_week: 'Monday',
    subject: '',
    start_time: '09:00',
    end_time: '10:30',
    location: '',
    faculty: '',
  })

  const [eventForm, setEventForm] = useState({
    title: '',
    date: new Date().toISOString().slice(0, 10),
    start_time: '14:00',
    end_time: '15:00',
    location: '',
    event_type: 'meeting',
  })

  const handleAddClass = async (e) => {
    e.preventDefault()
    setFormError(null)
    try {
      await addTimetableEntry({
        ...classForm,
        location: classForm.location || null,
        faculty: classForm.faculty || null,
      })
      setClassForm({ ...classForm, subject: '', location: '', faculty: '' })
      setClassModalOpen(false)
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save class')
    }
  }

  const handleAddEvent = async (e) => {
    e.preventDefault()
    setFormError(null)
    try {
      await addCalendarEvent({
        ...eventForm,
        location: eventForm.location || null,
      })
      setEventForm({ ...eventForm, title: '', location: '' })
      setEventModalOpen(false)
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save event')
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

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">
            Timetable &amp; Calendar
          </h2>
          <p className="text-xs text-slate-500">
            Manage weekly classes (`/api/timetable`) and scheduled events (`/api/events`).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => {
              setFormError(null)
              setClassModalOpen(true)
            }}
          >
            <Plus className="h-4 w-4" />
            Add Class
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              setFormError(null)
              setEventModalOpen(true)
            }}
          >
            <CalendarPlus className="h-4 w-4" />
            Add Event
          </Button>
        </div>
      </div>

      <CalendarView
        events={events}
        timetable={timetable}
        onDeleteEvent={deleteCalendarEvent}
        onDeleteTimetable={deleteTimetableEntry}
      />

      {/* Add Timetable Class Modal */}
      <Dialog open={classModalOpen} onOpenChange={setClassModalOpen}>
        <DialogContent
          title="Add Weekly Timetable Class"
          description="Saved to SQLite and used by Gemini for schedule & free-slot queries."
          onClose={() => setClassModalOpen(false)}
        >
          <form onSubmit={handleAddClass} className="space-y-4">
            {formError && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {formError}
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Day of Week
                </label>
                <Select
                  value={classForm.day_of_week}
                  onChange={(e) =>
                    setClassForm({ ...classForm, day_of_week: e.target.value })
                  }
                >
                  {DAYS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Subject
                </label>
                <Input
                  required
                  placeholder="e.g., DBMS Lecture"
                  value={classForm.subject}
                  onChange={(e) =>
                    setClassForm({ ...classForm, subject: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Start Time
                </label>
                <Input
                  type="time"
                  required
                  value={classForm.start_time}
                  onChange={(e) =>
                    setClassForm({ ...classForm, start_time: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  End Time
                </label>
                <Input
                  type="time"
                  required
                  value={classForm.end_time}
                  onChange={(e) =>
                    setClassForm({ ...classForm, end_time: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Classroom / Location
                </label>
                <Input
                  placeholder="e.g., CS-204"
                  value={classForm.location}
                  onChange={(e) =>
                    setClassForm({ ...classForm, location: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Faculty (Optional)
                </label>
                <Input
                  placeholder="e.g., Prof. Mehta"
                  value={classForm.faculty}
                  onChange={(e) =>
                    setClassForm({ ...classForm, faculty: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setClassModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Save Class
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Event Modal */}
      <Dialog open={eventModalOpen} onOpenChange={setEventModalOpen}>
        <DialogContent
          title="Add Meeting or Event"
          description="Saved to SQLite and factored into your daily availability."
          onClose={() => setEventModalOpen(false)}
        >
          <form onSubmit={handleAddEvent} className="space-y-4">
            {formError && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {formError}
              </div>
            )}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Event Title
              </label>
              <Input
                required
                placeholder="e.g., Product Engineering Intern Sync"
                value={eventForm.title}
                onChange={(e) =>
                  setEventForm({ ...eventForm, title: e.target.value })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Date
                </label>
                <Input
                  type="date"
                  required
                  value={eventForm.date}
                  onChange={(e) =>
                    setEventForm({ ...eventForm, date: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Event Type
                </label>
                <Select
                  value={eventForm.event_type}
                  onChange={(e) =>
                    setEventForm({ ...eventForm, event_type: e.target.value })
                  }
                >
                  <option value="meeting">Meeting</option>
                  <option value="study">Study Session</option>
                  <option value="exam">Exam</option>
                  <option value="personal">Personal</option>
                  <option value="other">Other</option>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Start Time
                </label>
                <Input
                  type="time"
                  required
                  value={eventForm.start_time}
                  onChange={(e) =>
                    setEventForm({ ...eventForm, start_time: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  End Time
                </label>
                <Input
                  type="time"
                  required
                  value={eventForm.end_time}
                  onChange={(e) =>
                    setEventForm({ ...eventForm, end_time: e.target.value })
                  }
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Location (Optional)
              </label>
              <Input
                placeholder="e.g., Google Meet or Room 108"
                value={eventForm.location}
                onChange={(e) =>
                  setEventForm({ ...eventForm, location: e.target.value })
                }
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setEventModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Save Event
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

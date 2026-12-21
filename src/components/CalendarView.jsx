import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Clock, MapPin, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

const EVENT_STYLES = {
  meeting: {
    pill: 'border-indigo-200 bg-indigo-50 text-indigo-900',
    dot: 'bg-indigo-700',
    badge: 'navy',
    label: 'Meeting',
  },
  study: {
    pill: 'border-teal-200 bg-teal-50 text-teal-900',
    dot: 'bg-teal-600',
    badge: 'teal',
    label: 'Study / Event',
  },
  class: {
    pill: 'border-sky-200 bg-sky-50 text-sky-900',
    dot: 'bg-sky-600',
    badge: 'blue',
    label: 'Timetable Class',
  },
}

function getMondayOfCurrentWeek() {
  const now = new Date()
  const day = now.getDay()
  const diff = day === 0 ? -6 : 1 - day
  const monday = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + diff))
  return monday.toISOString().slice(0, 10)
}

function addDays(dateStr, offset) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d + offset))
  return dt.toISOString().slice(0, 10)
}

function formatDayHeader(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  return {
    weekday: dt.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }),
    fullWeekday: dt.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' }),
    dayNum: dt.getUTCDate(),
    month: dt.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }),
    year: dt.getUTCFullYear(),
  }
}

export function CalendarView({
  events,
  timetable = [],
  onDeleteEvent,
  onDeleteTimetable,
}) {
  const todayIso = new Date().toISOString().slice(0, 10)
  const [weekStart, setWeekStart] = useState(getMondayOfCurrentWeek)
  const [selectedDate, setSelectedDate] = useState(todayIso)

  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart]
  )

  const getItemsForDate = (dateIso) => {
    const { fullWeekday } = formatDayHeader(dateIso)
    const classItems = timetable
      .filter((c) => c.day_of_week === fullWeekday)
      .map((c) => ({
        uid: `tt-${c.id}`,
        rawId: c.id,
        source: 'timetable',
        title: c.subject,
        start_time: c.start_time,
        end_time: c.end_time,
        location: c.location || c.faculty || '',
        type: 'class',
      }))

    const eventItems = events
      .filter((e) => e.date === dateIso)
      .map((e) => ({
        uid: `ev-${e.id}`,
        rawId: e.id,
        source: 'event',
        title: e.title,
        start_time: e.start_time,
        end_time: e.end_time,
        location: e.location || '',
        type: e.event_type === 'meeting' ? 'meeting' : 'study',
      }))

    return [...classItems, ...eventItems].sort((a, b) =>
      a.start_time.localeCompare(b.start_time)
    )
  }

  const selectedDayItems = useMemo(
    () => getItemsForDate(selectedDate),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [events, timetable, selectedDate]
  )

  const startInfo = formatDayHeader(weekDays[0])
  const endInfo = formatDayHeader(weekDays[6])

  const shiftWeek = (delta) => {
    const nextStart = addDays(weekStart, delta * 7)
    setWeekStart(nextStart)
    setSelectedDate(nextStart)
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="text-base font-semibold text-slate-900">
            {startInfo.month} {startInfo.dayNum} – {endInfo.month} {endInfo.dayNum},{' '}
            {endInfo.year}
          </h2>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => shiftWeek(-1)}
              aria-label="Previous week"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setWeekStart(getMondayOfCurrentWeek())
                setSelectedDate(todayIso)
              }}
            >
              Today
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => shiftWeek(1)}
              aria-label="Next week"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
          {Object.entries(EVENT_STYLES).map(([key, style]) => (
            <span key={key} className="inline-flex items-center gap-1.5">
              <span className={cn('h-2 w-2 rounded-full', style.dot)} />
              {style.label}
            </span>
          ))}
        </div>
      </div>

      {/* Weekly grid + Daily schedule side-by-side */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle>Weekly Overview</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-2">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-7">
              {weekDays.map((day) => {
                const { weekday, dayNum } = formatDayHeader(day)
                const dayItems = getItemsForDate(day)
                const isSelected = day === selectedDate
                const isToday = day === todayIso

                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDate(day)}
                    className={cn(
                      'flex min-h-[140px] flex-col rounded-xl border p-2.5 text-left transition-all cursor-pointer',
                      isSelected
                        ? 'border-indigo-900 bg-indigo-50/30 ring-1 ring-indigo-900/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    )}
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[11px] font-medium text-slate-500">
                        {weekday}
                      </span>
                      <span
                        className={cn(
                          'flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold',
                          isToday
                            ? 'bg-slate-900 text-white'
                            : isSelected
                              ? 'bg-indigo-100 text-indigo-900'
                              : 'text-slate-700'
                        )}
                      >
                        {dayNum}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {dayItems.length === 0 ? (
                        <span className="block text-[11px] text-slate-400">Open</span>
                      ) : (
                        dayItems.map((evt) => {
                          const style = EVENT_STYLES[evt.type] || EVENT_STYLES.study
                          return (
                            <div
                              key={evt.uid}
                              className={cn(
                                'rounded-md border px-1.5 py-1 text-[10px] leading-tight',
                                style.pill
                              )}
                            >
                              <div className="font-semibold">{evt.start_time}</div>
                              <div className="truncate font-medium">{evt.title}</div>
                            </div>
                          )
                        })
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Daily Schedule Detail */}
        <Card>
          <CardHeader>
            <CardTitle>
              Daily Schedule · {formatDayHeader(selectedDate).weekday},{' '}
              {formatDayHeader(selectedDate).month} {formatDayHeader(selectedDate).dayNum}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {selectedDayItems.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                No classes or events scheduled for this day.
              </div>
            ) : (
              selectedDayItems.map((evt) => {
                const style = EVENT_STYLES[evt.type] || EVENT_STYLES.study
                return (
                  <div
                    key={evt.uid}
                    className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-medium text-slate-900">{evt.title}</h4>
                      <div className="flex items-center gap-1.5">
                        <Badge variant={style.badge}>{style.label}</Badge>
                        {evt.source === 'event' && onDeleteEvent && (
                          <button
                            type="button"
                            onClick={() => onDeleteEvent(evt.rawId)}
                            className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                            aria-label="Delete event"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {evt.source === 'timetable' && onDeleteTimetable && (
                          <button
                            type="button"
                            onClick={() => onDeleteTimetable(evt.rawId)}
                            className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                            aria-label="Delete timetable entry"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {evt.start_time} – {evt.end_time}
                      </span>
                      {evt.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" />
                          {evt.location}
                        </span>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

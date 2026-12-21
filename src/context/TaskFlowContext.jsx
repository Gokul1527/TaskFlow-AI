import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '@/lib/api'

const DEFAULT_PREFERENCES = {
  study_preferences: '',
  preferred_study_duration_minutes: 90,
  preferred_study_start: '18:00',
  preferred_study_end: '22:00',
  break_duration_minutes: 15,
  planning_window_start: '08:00',
  planning_window_end: '22:00',
}

const USER_PROFILE = {
  name: 'Student Workspace',
  email: 'Connected to SQLite',
  initials: 'TF',
}

const TaskFlowContext = createContext(null)

export function TaskFlowProvider({ children }) {
  const [tasks, setTasks] = useState([])
  const [timetable, setTimetable] = useState([])
  const [events, setEvents] = useState([])
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES)
  const [backendHealth, setBackendHealth] = useState(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [conversationId, setConversationId] = useState(null)
  const [chatMessages, setChatMessages] = useState([])
  const [chatLoading, setChatLoading] = useState(false)
  const [chatError, setChatError] = useState(null)

  const [globalSearch, setGlobalSearch] = useState('')
  const [notifications, setNotifications] = useState([])

  const loadAll = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [healthRes, tasksRes, timetableRes, eventsRes, prefsRes] =
        await Promise.all([
          api.health(),
          api.listTasks(),
          api.listTimetable(),
          api.listEvents(),
          api.getPreferences(),
        ])
      setBackendHealth(healthRes)
      setTasks(Array.isArray(tasksRes) ? tasksRes : [])
      setTimetable(Array.isArray(timetableRes) ? timetableRes : [])
      setEvents(Array.isArray(eventsRes) ? eventsRes : [])
      if (prefsRes) setPreferences(prefsRes)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reach FastAPI backend at http://localhost:8000'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  // Derive lightweight notifications from real pending tasks & today's events
  useEffect(() => {
    const todayIso = new Date().toISOString().slice(0, 10)
    const derived = []
    tasks
      .filter((t) => t.status !== 'completed' && t.due_date)
      .slice(0, 3)
      .forEach((t) => {
        derived.push({
          id: `notif-task-${t.id}`,
          title: t.title,
          description: `${t.subject} · ${t.priority} priority · Due ${t.due_date}`,
          time: t.due_date === todayIso ? 'Today' : t.due_date,
          read: false,
        })
      })
    setNotifications(derived)
  }, [tasks])

  const addTask = async (taskInput) => {
    const created = await api.createTask({
      title: taskInput.title.trim(),
      description: taskInput.description?.trim() || null,
      subject: taskInput.subject?.trim() || 'General',
      priority: taskInput.priority || 'Medium',
      due_date: taskInput.due_date || null,
      status: taskInput.status || 'pending',
    })
    setTasks((prev) => [created, ...prev])
    return created
  }

  const updateTask = async (taskId, updates) => {
    const updated = await api.updateTask(taskId, updates)
    setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)))
    return updated
  }

  const deleteTask = async (taskId) => {
    await api.deleteTask(taskId)
    setTasks((prev) => prev.filter((t) => t.id !== taskId))
  }

  const toggleTask = async (taskId) => {
    const target = tasks.find((t) => t.id === taskId)
    if (!target) return
    const nextStatus = target.status === 'completed' ? 'pending' : 'completed'
    await updateTask(taskId, { status: nextStatus })
  }

  const addTimetableEntry = async (entryInput) => {
    const created = await api.createTimetableEntry(entryInput)
    setTimetable((prev) => [...prev, created])
    return created
  }

  const deleteTimetableEntry = async (entryId) => {
    await api.deleteTimetableEntry(entryId)
    setTimetable((prev) => prev.filter((e) => e.id !== entryId))
  }

  const addCalendarEvent = async (eventInput) => {
    const created = await api.createEvent(eventInput)
    setEvents((prev) => [...prev, created])
    return created
  }

  const deleteCalendarEvent = async (eventId) => {
    await api.deleteEvent(eventId)
    setEvents((prev) => prev.filter((e) => e.id !== eventId))
  }

  const savePreferences = async (payload) => {
    const updated = await api.updatePreferences(payload)
    setPreferences(updated)
    return updated
  }

  const sendChatMessage = async (messageText) => {
    const trimmed = messageText.trim()
    if (!trimmed) return null
    setChatLoading(true)
    setChatError(null)
    try {
      const res = await api.chat({
        message: trimmed,
        conversation_id: conversationId,
      })
      setConversationId(res.conversation_id)
      setChatMessages(res.history || [])
      return res
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to contact AI Assistant'
      setChatError(msg)
      throw err
    } finally {
      setChatLoading(false)
    }
  }

  const resetConversation = () => {
    setConversationId(null)
    setChatMessages([])
    setChatError(null)
  }

  const markNotificationRead = (id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  const stats = useMemo(() => {
    const total = tasks.length
    const completed = tasks.filter((t) => t.status === 'completed').length
    const pending = total - completed
    const highPriorityPending = tasks.filter(
      (t) => t.status !== 'completed' && t.priority === 'High'
    ).length
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0
    return { total, completed, pending, highPriorityPending, completionRate }
  }, [tasks])

  const value = {
    user: USER_PROFILE,
    tasks,
    timetable,
    events,
    preferences,
    backendHealth,
    loading,
    error,
    retrySync: loadAll,
    notifications,
    conversationId,
    chatMessages,
    chatLoading,
    chatError,
    globalSearch,
    setGlobalSearch,
    stats,
    addTask,
    updateTask,
    deleteTask,
    toggleTask,
    addTimetableEntry,
    deleteTimetableEntry,
    addCalendarEvent,
    deleteCalendarEvent,
    savePreferences,
    sendChatMessage,
    resetConversation,
    markNotificationRead,
    markAllNotificationsRead,
  }

  return <TaskFlowContext.Provider value={value}>{children}</TaskFlowContext.Provider>
}

export function useTaskFlow() {
  const ctx = useContext(TaskFlowContext)
  if (!ctx) throw new Error('useTaskFlow must be used inside TaskFlowProvider')
  return ctx
}

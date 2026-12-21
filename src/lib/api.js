const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(
  /\/$/,
  ''
)

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })

  if (res.status === 204) {
    return null
  }

  let data = null
  try {
    data = await res.json()
  } catch {
    data = null
  }

  if (!res.ok) {
    const message =
      (data && (data.detail || data.message)) ||
      `Request failed with status ${res.status}`
    throw new Error(typeof message === 'string' ? message : JSON.stringify(message))
  }

  return data
}

export const api = {
  health: () => request('/api/health'),

  // Tasks
  listTasks: () => request('/api/tasks'),
  createTask: (payload) =>
    request('/api/tasks', { method: 'POST', body: JSON.stringify(payload) }),
  updateTask: (id, payload) =>
    request(`/api/tasks/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteTask: (id) => request(`/api/tasks/${id}`, { method: 'DELETE' }),

  // Timetable
  listTimetable: () => request('/api/timetable'),
  createTimetableEntry: (payload) =>
    request('/api/timetable', { method: 'POST', body: JSON.stringify(payload) }),
  updateTimetableEntry: (id, payload) =>
    request(`/api/timetable/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteTimetableEntry: (id) =>
    request(`/api/timetable/${id}`, { method: 'DELETE' }),

  // Events
  listEvents: () => request('/api/events'),
  createEvent: (payload) =>
    request('/api/events', { method: 'POST', body: JSON.stringify(payload) }),
  updateEvent: (id, payload) =>
    request(`/api/events/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteEvent: (id) => request(`/api/events/${id}`, { method: 'DELETE' }),

  // Preferences
  getPreferences: () => request('/api/preferences'),
  updatePreferences: (payload) =>
    request('/api/preferences', { method: 'PUT', body: JSON.stringify(payload) }),

  // AI Chat
  chat: (payload) =>
    request('/api/chat', { method: 'POST', body: JSON.stringify(payload) }),
}

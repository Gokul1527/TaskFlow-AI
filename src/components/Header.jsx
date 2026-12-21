import { useEffect, useRef, useState } from 'react'
import { Bell, Check, Menu, Search, Sparkles } from 'lucide-react'
import { useTaskFlow } from '@/context/TaskFlowContext'
import { cn } from '@/lib/utils'

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  tasks: 'My Tasks',
  calendar: 'Calendar',
  assistant: 'AI Assistant',
  analytics: 'Productivity',
  settings: 'Settings',
}

export function Header({ activePage, onNavigate, onOpenMobileMenu }) {
  const {
    user,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    globalSearch,
    setGlobalSearch,
  } = useTaskFlow()

  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const notifRef = useRef(null)
  const profileRef = useRef(null)

  const unreadCount = notifications.filter((n) => !n.read).length

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false)
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter' && globalSearch.trim() && activePage !== 'tasks') {
      onNavigate('tasks')
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden cursor-pointer"
          aria-label="Open menu"
        >
          <Menu className="h-4 w-4" />
        </button>
        <h1 className="text-base font-semibold tracking-tight text-slate-900">
          {PAGE_TITLES[activePage] || 'Dashboard'}
        </h1>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Search */}
        <div className="relative hidden sm:block">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search tasks..."
            className="h-8 w-52 rounded-lg border border-slate-200 bg-slate-50/70 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 transition-all focus:w-64 focus:border-indigo-900/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-900/10"
          />
        </div>

        {/* Notifications Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((o) => !o)
              setProfileOpen(false)
            }}
            className="relative inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-teal-600 ring-2 ring-white" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
              <div className="flex items-center justify-between px-2.5 py-1.5">
                <span className="text-xs font-semibold text-slate-900">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-700 hover:text-teal-800 cursor-pointer"
                  >
                    <Check className="h-3 w-3" />
                    Mark all read
                  </button>
                )}
              </div>
              <div className="mt-1 max-h-72 space-y-1 overflow-y-auto">
                {notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className={cn(
                      'w-full rounded-lg p-2.5 text-left transition-colors cursor-pointer',
                      n.read ? 'hover:bg-slate-50' : 'bg-teal-50/50 hover:bg-teal-50'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-medium text-slate-900">{n.title}</span>
                      <span className="shrink-0 text-[10px] text-slate-400">{n.time}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] leading-snug text-slate-500">
                      {n.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((o) => !o)
              setNotifOpen(false)
            }}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white py-1 pl-1.5 pr-2.5 text-left hover:bg-slate-50 cursor-pointer"
          >
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-950 text-[11px] font-semibold text-white">
              {user.initials}
            </div>
            <span className="hidden text-xs font-medium text-slate-700 md:inline">
              {user.name}
            </span>
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
              <div className="border-b border-slate-100 px-2.5 py-2">
                <p className="text-xs font-semibold text-slate-900">{user.name}</p>
                <p className="truncate text-[11px] text-slate-500">{user.email}</p>
              </div>
              <div className="mt-1 space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('assistant')
                    setProfileOpen(false)
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5 text-teal-600" />
                  Ask AI Assistant
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('settings')
                    setProfileOpen(false)
                  }}
                  className="flex w-full items-center rounded-lg px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Profile &amp; Preferences
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

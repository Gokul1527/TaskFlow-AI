import { useEffect, useState } from 'react'
import { AlertCircle, Check, Loader2, Save, SlidersHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input, Textarea } from '@/components/ui/input'
import { useTaskFlow } from '@/context/TaskFlowContext'

export function Settings() {
  const { preferences, loading, error, savePreferences } = useTaskFlow()
  const [form, setForm] = useState(preferences)
  const [saving, setSaving] = useState(false)
  const [savedNotice, setSavedNotice] = useState(false)
  const [saveError, setSaveError] = useState(null)

  useEffect(() => {
    setForm(preferences)
  }, [preferences])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setSaveError(null)
    try {
      await savePreferences({
        study_preferences: form.study_preferences || null,
        preferred_study_duration_minutes: Number(form.preferred_study_duration_minutes),
        preferred_study_start: form.preferred_study_start,
        preferred_study_end: form.preferred_study_end,
        break_duration_minutes: Number(form.break_duration_minutes),
        planning_window_start: form.planning_window_start,
        planning_window_end: form.planning_window_end,
      })
      setSavedNotice(true)
      setTimeout(() => setSavedNotice(false), 2200)
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save preferences')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">
            Study Preferences &amp; Planning Window
          </h2>
          <p className="text-xs text-slate-500">
            Saved in SQLite (`/api/preferences`) and used by Gemini when calculating free study slots.
          </p>
        </div>
        <Button type="submit" variant="primary" disabled={saving || loading}>
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : savedNotice ? (
            <>
              <Check className="h-4 w-4 text-teal-400" />
              Saved to SQLite
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              Save Preferences
            </>
          )}
        </Button>
      </div>

      {(error || saveError) && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{saveError || error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-slate-500" />
              <CardTitle>Study Hours &amp; Session Durations</CardTitle>
            </div>
            <CardDescription>
              Defines your ideal focus window and break cadence
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Preferred Study Start
                </label>
                <Input
                  type="time"
                  value={form.preferred_study_start}
                  onChange={(e) =>
                    setForm({ ...form, preferred_study_start: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Preferred Study End
                </label>
                <Input
                  type="time"
                  value={form.preferred_study_end}
                  onChange={(e) =>
                    setForm({ ...form, preferred_study_end: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Session Duration (minutes)
                </label>
                <Input
                  type="number"
                  min={15}
                  max={480}
                  step={5}
                  value={form.preferred_study_duration_minutes}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      preferred_study_duration_minutes: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Break Duration (minutes)
                </label>
                <Input
                  type="number"
                  min={0}
                  max={120}
                  step={5}
                  value={form.break_duration_minutes}
                  onChange={(e) =>
                    setForm({ ...form, break_duration_minutes: e.target.value })
                  }
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Daily Planning Window &amp; Notes</CardTitle>
            <CardDescription>
              Availability bounds used when computing free periods
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Planning Window Start
                </label>
                <Input
                  type="time"
                  value={form.planning_window_start}
                  onChange={(e) =>
                    setForm({ ...form, planning_window_start: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Planning Window End
                </label>
                <Input
                  type="time"
                  value={form.planning_window_end}
                  onChange={(e) =>
                    setForm({ ...form, planning_window_end: e.target.value })
                  }
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Study Preferences &amp; Notes
              </label>
              <Textarea
                placeholder="e.g., Prefer deep work in the evening, avoid heavy study right after lunch..."
                value={form.study_preferences || ''}
                onChange={(e) =>
                  setForm({ ...form, study_preferences: e.target.value })
                }
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </form>
  )
}

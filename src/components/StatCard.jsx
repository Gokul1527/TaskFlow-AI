import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export function StatCard({ title, value, subtitle, icon: Icon, trend, accent = 'slate' }) {
  const accentStyles = {
    slate: 'bg-slate-100 text-slate-700',
    navy: 'bg-indigo-50 text-indigo-900',
    teal: 'bg-teal-50 text-teal-700',
    amber: 'bg-amber-50 text-amber-700',
  }

  return (
    <Card className="transition-shadow hover:shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500">{title}</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-900">
              {value}
            </p>
          </div>
          {Icon && (
            <div
              className={cn(
                'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                accentStyles[accent] || accentStyles.slate
              )}
            >
              <Icon className="h-4 w-4" />
            </div>
          )}
        </div>
        {(subtitle || trend) && (
          <div className="mt-3 flex items-center gap-2 text-xs">
            {trend && <span className="font-medium text-teal-700">{trend}</span>}
            {subtitle && <span className="text-slate-500">{subtitle}</span>}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

import { CheckCircle2, Clock, Flame, TrendingUp } from 'lucide-react'
import {
  CategoryDistributionChart,
  ProductivityTrendChart,
  StudyHoursChart,
  WeeklyCompletionChart,
} from '@/components/Charts'
import { StatCard } from '@/components/StatCard'
import { useTaskFlow } from '@/context/TaskFlowContext'
import { PRODUCTIVITY_TREND_DATA, WEEKLY_COMPLETION_DATA } from '@/data/mockData'

export function Analytics() {
  const { tasks, stats } = useTaskFlow()
  const totalStudyHours = WEEKLY_COMPLETION_DATA.reduce((sum, d) => sum + d.studyHours, 0)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-slate-900">
          Productivity Analytics
        </h2>
        <p className="text-xs text-slate-500">
          Track task velocity, deep-work study hours, and workload balance.
        </p>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Completion Rate"
          value={`${stats.completionRate}%`}
          trend="+8%"
          subtitle="vs last week"
          icon={CheckCircle2}
          accent="teal"
        />
        <StatCard
          title="Weekly Study Hours"
          value={`${totalStudyHours.toFixed(1)}h`}
          trend="+2.4h"
          subtitle="above target"
          icon={Clock}
          accent="navy"
        />
        <StatCard
          title="Focus Streak"
          value="6 days"
          subtitle="Daily 3h+ deep work"
          icon={Flame}
          accent="amber"
        />
        <StatCard
          title="Productivity Index"
          value="86 / 100"
          trend="+11 pts"
          subtitle="4-week high"
          icon={TrendingUp}
          accent="slate"
        />
      </div>

      {/* Recharts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <WeeklyCompletionChart data={WEEKLY_COMPLETION_DATA} />
        <StudyHoursChart data={WEEKLY_COMPLETION_DATA} />
        <ProductivityTrendChart data={PRODUCTIVITY_TREND_DATA} />
        <CategoryDistributionChart tasks={tasks} />
      </div>
    </div>
  )
}

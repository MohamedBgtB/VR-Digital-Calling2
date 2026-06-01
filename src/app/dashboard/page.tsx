import { Suspense } from 'react'
import { Phone, Zap, Bell, Star } from 'lucide-react'
import { StatCard } from '@/components/ui/StatCard'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { getOverviewStats, getCallLogs, getAnalytics } from '@/lib/db'
import { OverviewCharts } from '@/components/dashboard/OverviewCharts'

async function OverviewContent() {
  const [stats, recentCalls, analytics] = await Promise.all([
    getOverviewStats().catch(() => ({ totalToday: 0, resolvedToday: 0, missedToday: 0, resolutionRate: 0, topAgents: [], subscription: null })),
    getCallLogs(6).catch(() => []),
    getAnalytics(7).catch(() => []),
  ])

  const STATUS_COLOR: Record<string, 'emerald' | 'amber' | 'rose'> = {
    Resolved: 'emerald', Transferred: 'amber', Missed: 'rose',
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1">Real-time overview of your AI agents</p>
        </div>
        <div className="text-sm text-slate-500 hidden md:block" suppressHydrationWarning>
          {typeof window !== 'undefined' ? new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }) : ''}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Calls Today"    value={stats.totalToday.toLocaleString('en-US')}     sub="Total incoming"        icon={<Phone size={18} />} color="indigo" />
        <StatCard label="AI Resolved"    value={`${stats.resolutionRate}%`}                   sub={`${stats.resolvedToday} resolved`} icon={<Zap size={18} />}   color="violet" />
        <StatCard label="Missed"         value={stats.missedToday.toLocaleString('en-US')}    sub="Needs follow-up"       icon={<Bell size={18} />}  color="rose" />
        <StatCard label="Plan"           value={stats.subscription?.plan ?? 'Starter'}        sub={`${stats.subscription?.minutes_used ?? 0} / ${stats.subscription?.minutes_limit ?? 500} min`} icon={<Star size={18} />} color="emerald" />
      </div>

      {/* Charts */}
      <OverviewCharts analytics={analytics} topAgents={stats.topAgents} />

      {/* Recent calls */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Calls</CardTitle>
          <a href="/dashboard/call-logs" className="text-xs text-indigo-400 hover:text-indigo-300">View all</a>
        </CardHeader>
        <CardContent>
          {recentCalls.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-sm">
              No calls yet. Once your AI agent receives calls, they'll appear here.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/5">
                    {['Caller', 'Language', 'Duration', 'Status', 'Time'].map(h => (
                      <th key={h} className="text-left pb-3 pr-4 text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recentCalls.map((log: any) => (
                    <tr key={log.id} className="border-b border-white/3 hover:bg-white/2 transition-colors">
                      <td className="py-3 pr-4 font-mono text-xs text-slate-300">{log.caller ?? '—'}</td>
                      <td className="py-3 pr-4"><Badge color={log.language === 'Arabic' ? 'indigo' : 'violet'}>{log.language}</Badge></td>
                      <td className="py-3 pr-4 text-xs text-slate-400">
                        {log.duration_sec ? `${Math.floor(log.duration_sec / 60)}:${String(log.duration_sec % 60).padStart(2, '0')}` : '—'}
                      </td>
                      <td className="py-3 pr-4"><Badge color={STATUS_COLOR[log.status] ?? 'slate'}>{log.status}</Badge></td>
                      <td className="py-3 text-xs text-slate-500">
                        {new Date(log.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="p-6 text-slate-400 text-sm">Loading…</div>}>
      <OverviewContent />
    </Suspense>
  )
}

'use client'
import { motion } from 'framer-motion'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'

const tt = { background: '#0f172a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, color: '#e2e8f0', fontSize: 12 }

interface Props {
  analytics: any[]
  topAgents: any[]
}

export function OverviewCharts({ analytics, topAgents }: Props) {
  const chartData = analytics.length > 0
    ? analytics.map(d => ({
        day: new Date(d.date).toLocaleDateString('en-US', { weekday: 'short' }),
        calls: d.total_calls,
        resolved: d.resolved,
      }))
    : [{ day: 'Mon', calls: 0, resolved: 0 }]

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle>Call Volume — Last 7 Days</CardTitle>
            <Badge color="indigo">Live</Badge>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tt} />
                <Area type="monotone" dataKey="calls"    name="Total"    stroke="#6366f1" strokeWidth={2} fill="url(#g1)" />
                <Area type="monotone" dataKey="resolved" name="Resolved" stroke="#8b5cf6" strokeWidth={2} fill="url(#g2)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Top Agents</CardTitle></CardHeader>
        <CardContent className="pt-2">
          {topAgents.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-6">No agents yet. Create one in AI Setup.</p>
          ) : (
            topAgents.map((a: any, i: number) => {
              const rate = a.calls_total > 0 ? Math.round((a.calls_resolved / a.calls_total) * 100) : 0
              return (
                <div key={a.id} className="mb-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-slate-300 truncate flex-1">{a.name}</span>
                    <span className="text-xs font-bold text-indigo-400 ml-2">{rate}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${rate}%` }}
                      transition={{ duration: 1, ease: 'easeOut', delay: i * 0.1 }}
                      className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full"
                    />
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5">{a.calls_total.toLocaleString('en-US')} calls</div>
                </div>
              )
            })
          )}
        </CardContent>
      </Card>
    </div>
  )
}

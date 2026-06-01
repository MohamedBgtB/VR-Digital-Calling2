'use client'
import { motion } from 'framer-motion'
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Phone, Zap, Mic, Star } from 'lucide-react'
import { StatCard } from '@/components/ui/StatCard'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'

const tt = { background: '#0f172a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, color: '#e2e8f0', fontSize: 12 }

export function AnalyticsClient({ analytics, logs }: { analytics: any[], logs: any[] }) {
  const totalCalls  = analytics.reduce((s, d) => s + (d.total_calls ?? 0), 0)
  const totalResolved = analytics.reduce((s, d) => s + (d.resolved ?? 0), 0)
  const resRate     = totalCalls > 0 ? Math.round((totalResolved / totalCalls) * 100) : 0
  const avgDuration = logs.length > 0
    ? Math.round(logs.reduce((s, l) => s + (l.duration_sec ?? 0), 0) / logs.length)
    : 0

  const chartData = analytics.map(d => ({
    day:      new Date(d.date).toLocaleDateString('en-US', { weekday: 'short' }),
    calls:    d.total_calls ?? 0,
    resolved: d.resolved    ?? 0,
  }))

  const arCount = logs.filter(l => l.language === 'Arabic').length
  const enCount = logs.filter(l => l.language === 'English').length
  const total   = arCount + enCount || 1
  const langData = [
    { name: 'Arabic',  value: Math.round((arCount / total) * 100), color: '#6366f1' },
    { name: 'English', value: Math.round((enCount / total) * 100), color: '#8b5cf6' },
  ]

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Analytics</h1>
        <p className="text-slate-400 text-sm mt-1">Last 7 days · {logs.length} total calls</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Calls"     value={totalCalls.toLocaleString('en-US')} sub="Last 7 days"       icon={<Phone size={18}/>} color="indigo" />
        <StatCard label="Resolution Rate" value={`${resRate}%`}                      sub="AI resolved"        icon={<Zap size={18}/>}   color="violet" />
        <StatCard label="Avg Duration"    value={avgDuration > 0 ? `${Math.floor(avgDuration/60)}:${String(avgDuration%60).padStart(2,'0')}` : '—'} sub="Per call" icon={<Mic size={18}/>} color="cyan" />
        <StatCard label="AI Score"        value={resRate > 0 ? `${resRate}/100` : '—'} sub="Performance"     icon={<Star size={18}/>}  color="emerald" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Calls Per Day</CardTitle></CardHeader>
          <CardContent>
            {chartData.length === 0 ? (
              <div className="h-48 flex items-center justify-center text-slate-600 text-sm">No data yet</div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tt} />
                  <Bar dataKey="calls"    fill="#6366f1" radius={[6,6,0,0]} name="Total" />
                  <Bar dataKey="resolved" fill="#8b5cf6" radius={[6,6,0,0]} name="Resolved" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Language Distribution</CardTitle></CardHeader>
          <CardContent>
            {logs.length === 0 ? (
              <div className="h-48 flex items-center justify-center text-slate-600 text-sm">No calls yet</div>
            ) : (
              <div className="flex items-center gap-6">
                <ResponsiveContainer width="55%" height={180}>
                  <PieChart>
                    <Pie data={langData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} dataKey="value" paddingAngle={5}>
                      {langData.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                    <Tooltip contentStyle={tt} formatter={(v) => `${v}%`} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-5">
                  {langData.map(l => (
                    <div key={l.name}>
                      <div className="flex items-center gap-2 mb-0.5">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: l.color }} />
                        <span className="text-sm text-slate-300">{l.name}</span>
                      </div>
                      <div className="text-2xl font-bold text-white">{l.value}%</div>
                      <div className="text-xs text-slate-600">{l.name === 'Arabic' ? arCount : enCount} calls</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

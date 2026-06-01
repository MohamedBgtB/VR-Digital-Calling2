'use client'
import { AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { callsPerDay, langDistribution } from '@/data/mock'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'

const tooltipStyle = {
  background: '#0f172a', border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: 12, color: '#e2e8f0', fontSize: 12,
}

export function AnalyticsPreview() {
  return (
    <section className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className="text-cyan-400 text-sm font-medium mb-3 uppercase tracking-widest">Analytics</div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Data-driven insights</h2>
          <p className="text-slate-400 text-lg">Understand every customer interaction in real-time</p>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle>Calls This Week</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={callsPerDay}>
                  <defs>
                    <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area type="monotone" dataKey="calls" name="Total" stroke="#6366f1" strokeWidth={2} fill="url(#g1)" />
                  <Area type="monotone" dataKey="resolved" name="Resolved" stroke="#8b5cf6" strokeWidth={2} fill="none" strokeDasharray="4 2" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Language Distribution</CardTitle></CardHeader>
            <CardContent>
              <div className="flex items-center gap-8">
                <ResponsiveContainer width="55%" height={180}>
                  <PieChart>
                    <Pie data={langDistribution} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" paddingAngle={4}>
                      {langDistribution.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-5">
                  {langDistribution.map((l) => (
                    <div key={l.name}>
                      <div className="flex items-center gap-2 mb-0.5">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: l.color }} />
                        <span className="text-sm text-slate-300">{l.name}</span>
                      </div>
                      <div className="text-2xl font-bold text-white">{l.value}%</div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}

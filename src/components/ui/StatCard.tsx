'use client'
import { motion } from 'framer-motion'

type Color = 'indigo' | 'violet' | 'emerald' | 'rose' | 'amber' | 'cyan'

const colorMap: Record<Color, { bg: string; border: string; icon: string; glow: string }> = {
  indigo:  { bg: 'from-indigo-500/15 to-indigo-600/5',  border: 'border-indigo-500/20',  icon: '#6366f1', glow: 'rgba(99,102,241,0.15)' },
  violet:  { bg: 'from-violet-500/15 to-violet-600/5',  border: 'border-violet-500/20',  icon: '#8b5cf6', glow: 'rgba(139,92,246,0.15)' },
  emerald: { bg: 'from-emerald-500/15 to-emerald-600/5', border: 'border-emerald-500/20', icon: '#10b981', glow: 'rgba(16,185,129,0.15)' },
  rose:    { bg: 'from-rose-500/15 to-rose-600/5',      border: 'border-rose-500/20',    icon: '#f43f5e', glow: 'rgba(244,63,94,0.15)' },
  amber:   { bg: 'from-amber-500/15 to-amber-600/5',    border: 'border-amber-500/20',   icon: '#f59e0b', glow: 'rgba(245,158,11,0.15)' },
  cyan:    { bg: 'from-cyan-500/15 to-cyan-600/5',      border: 'border-cyan-500/20',    icon: '#06b6d4', glow: 'rgba(6,182,212,0.15)' },
}

interface StatCardProps {
  label: string
  value: string
  sub?: string
  icon: React.ReactNode
  color?: Color
  delta?: number
}

export function StatCard({ label, value, sub, icon, color = 'indigo', delta }: StatCardProps) {
  const c = colorMap[color]
  return (
    <motion.div
      whileHover={{ y: -2, scale: 1.01 }}
      className={`relative rounded-2xl border bg-gradient-to-br ${c.bg} ${c.border} p-5 overflow-hidden`}
    >
      <div className="absolute inset-0 pointer-events-none opacity-40"
        style={{ background: `radial-gradient(circle at 80% 20%, ${c.glow}, transparent 60%)` }} />
      <div className="flex items-start justify-between mb-3 relative z-10">
        <div className="p-2 rounded-xl" style={{ background: `${c.icon}20`, border: `1px solid ${c.icon}30` }}>
          <div style={{ color: c.icon }}>{icon}</div>
        </div>
        {delta !== undefined && (
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
            delta > 0 ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'
          }`}>
            {delta > 0 ? '↑' : '↓'} {Math.abs(delta)}%
          </span>
        )}
      </div>
      <div className="text-2xl font-bold text-white mb-0.5 relative z-10">{value}</div>
      <div className="text-xs text-slate-400 relative z-10">{label}</div>
      {sub && <div className="text-xs text-slate-600 mt-0.5 relative z-10">{sub}</div>}
    </motion.div>
  )
}

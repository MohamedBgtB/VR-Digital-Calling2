'use client'
import { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, Play } from 'lucide-react'
import { Waveform } from '@/components/ui/Waveform'
import { Badge } from '@/components/ui/Badge'

const liveCallsMock = [
  { num: '+974 5551 2345', lang: 'AR', business: 'Al Mourjan Restaurant', active: true },
  { num: '+974 3312 8876', lang: 'EN', business: 'Qatar Dental Clinic',   active: true },
  { num: '+974 6678 4321', lang: 'AR', business: 'Lusail Real Estate',    active: false },
]

export function Hero() {
  return (
    <section className="relative pt-36 pb-24 px-6 overflow-hidden">
      {/* bg glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full opacity-20"
          style={{ background: 'radial-gradient(ellipse, #4f46e5 0%, #7c3aed 40%, transparent 70%)', filter: 'blur(80px)' }} />
      </div>

      {/* Badge */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex justify-center mb-8">
        <div className="flex items-center gap-2 text-sm border border-indigo-500/30 bg-indigo-500/10 rounded-full px-4 py-2 text-indigo-300">
          <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full pulse-dot" />
          Now serving businesses across Qatar &amp; the Gulf
        </div>
      </motion.div>

      {/* Headline */}
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="text-center max-w-5xl mx-auto relative z-10">
        <h1 className="text-5xl md:text-7xl font-bold leading-tight tracking-tight mb-6">
          <span className="text-white">AI Voice Agents</span><br />
          <span className="gradient-text">for Businesses in Qatar</span>
        </h1>
        <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          Automate customer calls in <strong className="text-white">Arabic & English</strong> with intelligent AI phone agents. Never miss a customer call again.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Link href="/auth/register"
              className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold px-8 py-4 rounded-2xl shadow-lg shadow-indigo-500/30 transition-all">
              Start Free Trial <ArrowRight size={18} />
            </Link>
          </motion.div>
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Link href="/demo"
              className="flex items-center gap-2 border border-white/15 hover:border-white/30 text-white font-medium px-8 py-4 rounded-2xl transition-all bg-white/5 hover:bg-white/8">
              <Play size={16} /> Book Demo
            </Link>
          </motion.div>
        </div>

        {/* Stats */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
          className="mt-14 grid grid-cols-3 gap-8 max-w-sm mx-auto">
          {[['98%', 'AI Resolution'], ['<0.5s', 'Response Time'], ['24/7', 'Always On']].map(([v, l]) => (
            <div key={l} className="text-center">
              <div className="text-2xl font-bold text-white">{v}</div>
              <div className="text-xs text-slate-500 mt-0.5">{l}</div>
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* Dashboard preview */}
      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="max-w-4xl mx-auto mt-20">
        <div className="rounded-3xl border border-white/10 bg-slate-900/80 backdrop-blur-xl overflow-hidden shadow-2xl shadow-indigo-500/10">
          {/* Window chrome */}
          <div className="flex items-center gap-2 px-5 py-3 border-b border-white/5 bg-slate-950/50">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-rose-500/70" />
              <div className="w-3 h-3 rounded-full bg-amber-500/70" />
              <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
            </div>
            <div className="flex-1 text-center text-xs text-slate-500 font-mono">app.vrdigitalcalling.qa — Dashboard</div>
          </div>
          {/* Stats row */}
          <div className="p-5 grid grid-cols-2 md:grid-cols-4 gap-3 border-b border-white/5">
            {[['1,247', 'Total Calls', '#6366f1'], ['94%', 'AI Resolved', '#8b5cf6'], ['38', 'Active Agents', '#10b981'], ['4.8★', 'Satisfaction', '#f59e0b']].map(([v, l, c]) => (
              <div key={l} className="rounded-xl border border-white/5 bg-white/3 p-3">
                <div className="text-lg font-bold" style={{ color: c }}>{v}</div>
                <div className="text-xs text-slate-500 mt-0.5">{l}</div>
              </div>
            ))}
          </div>
          {/* Live calls */}
          <div className="p-5">
            <div className="text-xs text-slate-500 mb-3 font-medium uppercase tracking-wider">Live Call Activity</div>
            <div className="space-y-2">
              {liveCallsMock.map((c, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/3 border border-white/5">
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${c.active ? 'bg-emerald-400 pulse-dot' : 'bg-slate-600'}`} />
                  <span className="text-sm font-mono text-slate-300">{c.num}</span>
                  <Badge color={c.lang === 'AR' ? 'indigo' : 'violet'}>{c.lang}</Badge>
                  <span className="text-xs text-slate-500 flex-1 truncate">{c.business}</span>
                  {c.active && <Waveform active bars={12} color="#6366f1" height={28} />}
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  )
}

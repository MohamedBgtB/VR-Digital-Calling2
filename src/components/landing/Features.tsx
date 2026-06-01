'use client'
import { motion } from 'framer-motion'
import { Phone, Globe, BarChart2, Mic, Brain, Calendar, Headphones, Database } from 'lucide-react'

const features = [
  { icon: Phone,       title: 'AI Phone Calls',      desc: 'Answers every call 24/7 with natural-sounding AI voice', color: '#6366f1' },
  { icon: Globe,       title: 'Arabic & English',     desc: 'Seamless bilingual support with Gulf dialect understanding', color: '#8b5cf6' },
  { icon: BarChart2,   title: 'Real-Time Analytics',  desc: 'Live dashboards showing calls, resolution rates, and trends', color: '#06b6d4' },
  { icon: Mic,         title: 'Call Recording',        desc: 'Every conversation recorded and transcribed automatically', color: '#10b981' },
  { icon: Brain,       title: 'Smart FAQ Responses',  desc: 'Learns your business data and answers complex questions', color: '#f59e0b' },
  { icon: Calendar,    title: 'Appointment Booking',  desc: 'Books appointments directly into your calendar system', color: '#f43f5e' },
  { icon: Headphones,  title: 'Human Handoff',        desc: 'Intelligently transfers to human agents when needed', color: '#ec4899' },
  { icon: Database,    title: 'CRM Integration',      desc: 'Syncs with Salesforce, HubSpot, and custom systems', color: '#14b8a6' },
]

export function Features() {
  return (
    <section className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className="text-indigo-400 text-sm font-medium mb-3 uppercase tracking-widest">Capabilities</div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Everything your business needs</h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">A complete AI voice platform built for the Gulf market</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              whileHover={{ y: -4 }}
              className="group rounded-2xl border border-white/8 bg-slate-900/50 backdrop-blur-sm p-5 hover:border-white/15 transition-all cursor-default"
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                style={{ background: `${f.color}22`, border: `1px solid ${f.color}33` }}>
                <f.icon size={18} style={{ color: f.color }} />
              </div>
              <h3 className="font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

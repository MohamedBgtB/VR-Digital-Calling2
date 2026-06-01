'use client'
import { motion } from 'framer-motion'
import { Upload, Brain, Phone } from 'lucide-react'

const steps = [
  { n: '01', icon: Upload, title: 'Upload Business Info',     desc: 'Add your FAQs, services, hours, phone numbers, and any documents. Takes less than 15 minutes.', color: '#6366f1' },
  { n: '02', icon: Brain,  title: 'AI Learns Your Business',  desc: 'VR Digital Calling processes your data and trains an AI agent that knows everything about your business.',    color: '#8b5cf6' },
  { n: '03', icon: Phone,  title: 'AI Answers Your Calls',    desc: 'Your AI agent goes live and starts handling customer calls in Arabic and English, 24/7.',         color: '#a855f7' },
]

export function HowItWorks() {
  return (
    <section className="py-24 px-6 relative">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] opacity-10 rounded-full"
          style={{ background: 'radial-gradient(ellipse, #4f46e5, transparent 70%)', filter: 'blur(60px)' }} />
      </div>
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <div className="text-violet-400 text-sm font-medium mb-3 uppercase tracking-widest">Process</div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Live in 24 hours</h2>
          <p className="text-slate-400 text-lg">Three simple steps to automate your business calls</p>
        </div>
        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-10">
          <div className="hidden md:block absolute top-14 left-[calc(16.66%+3rem)] right-[calc(16.66%+3rem)] h-px"
            style={{ background: 'linear-gradient(90deg, #6366f150, #8b5cf680, #a855f750)' }} />
          {steps.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="relative text-center"
            >
              <div className="relative inline-flex mb-6">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto"
                  style={{ background: `${s.color}22`, border: `1px solid ${s.color}44` }}>
                  <s.icon size={24} style={{ color: s.color }} />
                </div>
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center text-white"
                  style={{ background: s.color }}>
                  {i + 1}
                </div>
              </div>
              <h3 className="text-xl font-bold text-white mb-3">{s.title}</h3>
              <p className="text-slate-400 leading-relaxed text-sm">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

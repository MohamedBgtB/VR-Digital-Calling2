'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Play, Square, Check } from 'lucide-react'
import { Waveform } from '@/components/ui/Waveform'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent } from '@/components/ui/Card'

const demoMessages = [
  { role: 'ai',     text: 'مرحباً بكم في مطعم المرجان. كيف يمكنني مساعدتكم اليوم؟' },
  { role: 'caller', text: 'ابي احجز طاولة لأربعة أشخاص الليلة' },
  { role: 'ai',     text: 'بالطبع! عندي أوقات متاحة الساعة ٧ و ٨:٣٠ مساءً. أيهما تفضل؟' },
  { role: 'caller', text: 'الساعة ٧ مناسبة' },
  { role: 'ai',     text: 'ممتاز! تم تأكيد حجزك لأربعة أشخاص الساعة ٧ مساءً. هل تحتاج أي شيء آخر؟' },
]

const aiFeatures = ['Arabic Gulf dialect support','Natural conversation flow','Instant knowledge retrieval','Handles interruptions gracefully']

export function AiDemo() {
  const [playing, setPlaying] = useState(false)
  return (
    <section className="py-24 px-6">
      <div className="max-w-5xl mx-auto">
        <Card glow className="relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none opacity-25">
            <div className="absolute top-0 right-0 w-80 h-80 rounded-full"
              style={{ background: 'radial-gradient(circle, #4f46e5, transparent 70%)', filter: 'blur(60px)' }} />
          </div>
          <CardContent className="p-8 md:p-12">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <Badge color="indigo">Live Demo</Badge>
                <h2 className="text-3xl font-bold text-white mt-4 mb-4">Hear VR Digital Calling in action</h2>
                <p className="text-slate-400 mb-6 leading-relaxed text-sm">
                  Experience how naturally VR Digital Calling handles customer calls in Arabic and English. Indistinguishable from a professional call center agent.
                </p>
                <ul className="space-y-2.5 mb-8">
                  {aiFeatures.map((f) => (
                    <li key={f} className="flex items-center gap-3">
                      <div className="w-5 h-5 rounded-full bg-indigo-500/20 flex items-center justify-center flex-shrink-0">
                        <Check size={11} className="text-indigo-400" />
                      </div>
                      <span className="text-sm text-slate-300">{f}</span>
                    </li>
                  ))}
                </ul>
                <motion.button
                  whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  onClick={() => setPlaying(!playing)}
                  className="flex items-center gap-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-6 py-3 rounded-xl transition-all"
                >
                  {playing ? <Square size={16} /> : <Play size={16} />}
                  {playing ? 'Stop Demo' : 'Play Sample Call'}
                </motion.button>
              </div>

              <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-5">
                <div className="flex items-center gap-3 mb-4 pb-3 border-b border-white/5">
                  <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center text-xs font-bold text-indigo-300">AI</div>
                  <div>
                    <div className="text-xs font-medium text-white">VR Digital Calling — Al Mourjan Restaurant</div>
                    <div className="text-xs text-slate-500">{playing ? 'Speaking...' : 'Ready'}</div>
                  </div>
                  <div className="ml-auto">
                    <Waveform active={playing} bars={14} color="#6366f1" height={28} />
                  </div>
                </div>
                <div className="space-y-3 text-sm max-h-64 overflow-y-auto">
                  {demoMessages.map((m, i) => (
                    <div key={i} className={`flex ${m.role === 'caller' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-xs rounded-xl p-3 text-sm leading-relaxed ${
                        m.role === 'ai'
                          ? 'bg-indigo-500/10 text-slate-300 rounded-tl-none'
                          : 'bg-white/5 text-slate-400 rounded-tr-none'
                      }`}>
                        {m.text}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}

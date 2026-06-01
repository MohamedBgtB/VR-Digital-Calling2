'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { Phone, Play, Check, Bot, Globe } from 'lucide-react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Waveform } from '@/components/ui/Waveform'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'

interface DemoSlot { id: string; name: string; greeting: string; language: string; context: string }

const sampleConvos: Record<string, { role: string; text: string; translation?: string }[]> = {
  '1': [
    { role: 'ai',     text: 'مرحباً بكم في مطعم المرجان. كيف يمكنني مساعدتكم؟', translation: 'Welcome to Al Mourjan Restaurant. How can I help?' },
    { role: 'caller', text: 'كم سعر الحمور المشوي؟', translation: 'How much is the grilled hammour?' },
    { role: 'ai',     text: 'الحمور المشوي بسعر ١٨٠ ريال. هل تريد حجز طاولة؟', translation: 'Grilled hammour is 180 QAR. Would you like to book a table?' },
  ],
  '2': [
    { role: 'ai',     text: 'أهلاً بعيادة قطر لطب الأسنان. كيف يمكنني مساعدتكم؟', translation: 'Hello, Qatar Dental Clinic. How can I help?' },
    { role: 'caller', text: 'I need to book a teeth whitening appointment' },
    { role: 'ai',     text: 'Of course! Teeth whitening is 800 QAR. We have slots tomorrow at 10AM or 3PM. Which works?' },
  ],
  '3': [
    { role: 'ai',     text: 'مرحباً، شركة لوسيل العقارية. كيف يمكنني مساعدتكم؟', translation: 'Hello, Lusail Real Estate. How can I help?' },
    { role: 'caller', text: 'What is the price of a 2-bedroom in Lusail?' },
    { role: 'ai',     text: 'We have 2BR apartments in Fox Hills from 950,000 QAR. Would you like to schedule a viewing?' },
  ],
  '4': [
    { role: 'ai',     text: 'أهلاً، مركز بريميوم للسيارات. بماذا نخدمك؟', translation: 'Hello, Premium Auto Service. How can I help?' },
    { role: 'caller', text: 'كم سعر تغيير الزيت؟', translation: 'How much is an oil change?' },
    { role: 'ai',     text: 'تغيير الزيت العادي بـ٨٠ ريال، والزيت الصناعي بـ١٥٠ ريال. متى تريد الموعد؟', translation: 'Regular oil change is 80 QAR, synthetic is 150 QAR. When would you like to come?' },
  ],
}

function CallSimulator({ slots }: { slots: DemoSlot[] }) {
  const [selectedSlot, setSelectedSlot] = useState<DemoSlot | null>(null)
  const [step, setStep]                 = useState(-1)
  const [playing, setPlaying]           = useState(false)

  const convo = selectedSlot ? (sampleConvos[selectedSlot.id] ?? sampleConvos['1']) : []
  const aiTalking = playing && step >= 0 && convo[step]?.role === 'ai'

  function startCall(slot: DemoSlot) {
    setSelectedSlot(slot); setStep(0); setPlaying(true)
    let i = 0
    const iv = setInterval(() => {
      i++
      if (i >= convo.length) { clearInterval(iv); setPlaying(false); setStep(convo.length); return }
      setStep(i)
    }, 2400)
  }

  function reset() { setSelectedSlot(null); setStep(-1); setPlaying(false) }

  const activeSlots = slots.filter(s => s.context && !s.context.includes('demo slot'))

  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/70 overflow-hidden">
      <div className="flex items-center gap-2 px-5 py-3 border-b border-white/5 bg-slate-900/50">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-rose-500/70" />
          <div className="w-3 h-3 rounded-full bg-amber-500/70" />
          <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
        </div>
        <div className="flex-1 text-center text-xs font-mono text-slate-500">VR Digital Calling · Demo Simulator</div>
        {playing && (
          <div className="flex items-center gap-1.5 text-xs text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot" />Live
          </div>
        )}
      </div>

      <div className="p-5 min-h-72">
        {!selectedSlot ? (
          <div className="space-y-3">
            <p className="text-xs text-slate-500 text-center mb-4">Choose a business to simulate a customer call</p>
            {activeSlots.length === 0 ? (
              <p className="text-center text-xs text-slate-600 py-8">Loading demo slots…</p>
            ) : (
              activeSlots.slice(0, 4).map(slot => (
                <button key={slot.id} onClick={() => startCall(slot)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl border border-white/8 hover:border-indigo-500/40 hover:bg-indigo-500/5 transition-all text-left group">
                  <div className="w-8 h-8 rounded-xl bg-indigo-500/10 flex items-center justify-center text-sm font-bold text-indigo-400 group-hover:bg-indigo-500/20 transition-all">
                    {slot.id}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-white">{slot.name}</div>
                    <div className="text-xs text-slate-500 truncate">{slot.greeting}</div>
                  </div>
                  <Play size={14} className="text-slate-500 group-hover:text-indigo-400 transition-colors" />
                </button>
              ))
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-indigo-500/5 border border-indigo-500/15 mb-4">
              <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center text-xs font-bold text-indigo-300">AI</div>
              <div className="flex-1">
                <div className="text-xs font-medium text-white">{selectedSlot.name}</div>
                <div className="text-xs text-slate-500">
                  {aiTalking ? 'Speaking…' : playing ? 'Listening…' : 'Call ended'}
                </div>
              </div>
              <Waveform active={aiTalking} bars={14} color="#6366f1" height={26} />
            </div>
            {convo.slice(0, Math.min(step + 1, convo.length)).map((m, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                className={`flex gap-2 ${m.role === 'caller' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${m.role === 'ai' ? 'bg-indigo-500/30 text-indigo-300' : 'bg-slate-700 text-slate-300'}`}>
                  {m.role === 'ai' ? 'AI' : 'C'}
                </div>
                <div className={`max-w-xs rounded-2xl p-3 ${m.role === 'ai' ? 'bg-indigo-500/10 rounded-tl-none' : 'bg-white/5 rounded-tr-none'}`}>
                  <p className="text-sm text-white leading-relaxed">{m.text}</p>
                  {m.translation && <p className="text-xs text-slate-500 mt-1 italic">{m.translation}</p>}
                </div>
              </motion.div>
            ))}
            {!playing && step >= convo.length && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center pt-2">
                <div className="inline-flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-4 py-1.5 mb-3">
                  <Check size={11} /> Resolved by AI — no human needed
                </div>
                <div>
                  <button onClick={reset} className="text-xs text-indigo-400 hover:text-indigo-300">↺ Try another</button>
                </div>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default function DemoPage() {
  const [slots, setSlots]         = useState<DemoSlot[]>([])
  // ✅ FIX: don't read process.env during render — causes SSR/client mismatch
  // Read it only on client via useEffect
  const [demoPhone, setDemoPhone] = useState('+974 4444 0000')

  useEffect(() => {
    // Safe to access env vars here — runs only in the browser
    const phone = process.env.NEXT_PUBLIC_DEMO_PHONE
    if (phone) setDemoPhone(phone)

    fetch('/api/demo-sessions/slots')
      .then(r => r.json())
      .then(d => setSlots(d.slots ?? []))
      .catch(() => {})
  }, [])

  const activeSlots = slots.filter(s => s.context && !s.context.includes('demo slot'))

  return (
    <div className="min-h-screen bg-[#070b14]">
      <Navbar />
      <main className="pt-24">

        {/* Hero */}
        <section className="py-20 px-6 text-center relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] opacity-15 rounded-full"
              style={{ background: 'radial-gradient(ellipse, #4f46e5, transparent 70%)', filter: 'blur(70px)' }} />
          </div>
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 max-w-3xl mx-auto">
            <Badge color="indigo" className="mb-4">Live Demo</Badge>
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-5">
              One number.<br />
              <span className="gradient-text">Many AI agents.</span>
            </h1>
            <p className="text-xl text-slate-400 mb-8 leading-relaxed">
              Call the number, pick a business, and talk to an AI trained on real business data —
              in <strong className="text-white">Arabic or English</strong>.
            </p>

            {/* Phone CTA — rendered client-side only to avoid hydration mismatch */}
            <div className="inline-flex flex-col sm:flex-row items-center gap-5 bg-slate-900/80 border border-white/10 rounded-2xl px-8 py-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                  <Phone size={20} className="text-emerald-400" />
                </div>
                <div className="text-left">
                  <div className="text-xs text-slate-500 mb-0.5">Call our demo line</div>
                  {/* ✅ Rendered after hydration — no mismatch */}
                  <div className="text-2xl font-bold font-mono text-white tracking-widest">{demoPhone}</div>
                </div>
              </div>
              {activeSlots.length > 0 && (
                <>
                  <div className="hidden sm:block w-px h-10 bg-white/10" />
                  <div className="space-y-1 text-left">
                    {activeSlots.slice(0, 4).map(s => (
                      <div key={s.id} className="flex items-center gap-2 text-xs text-slate-400">
                        <kbd className="bg-white/8 border border-white/10 rounded px-1.5 py-0.5 text-slate-300 font-mono">{s.id}</kbd>
                        {s.name}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </section>

        {/* How it works */}
        <section className="py-8 px-6">
          <div className="max-w-5xl mx-auto">
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { icon: Phone, color: '#6366f1', title: 'Call the number',       desc: 'Dial once. The AI menu tells you which business to press.' },
                { icon: Bot,   color: '#8b5cf6', title: 'Press a number (1–5)',  desc: 'Each slot is a different business with its own AI agent.' },
                { icon: Globe, color: '#10b981', title: 'AI answers in AR or EN', desc: 'Speak Arabic or English — the AI detects and responds naturally.' },
              ].map((f, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                  className="rounded-2xl border border-white/8 bg-slate-900/50 p-5">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: `${f.color}20` }}>
                    <f.icon size={18} style={{ color: f.color }} />
                  </div>
                  <div className="font-semibold text-white text-sm mb-1">{f.title}</div>
                  <div className="text-xs text-slate-400 leading-relaxed">{f.desc}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Simulator + Slots */}
        <section className="py-16 px-6">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-10">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Try it in the browser</h2>
              <p className="text-slate-400 text-sm mb-5">Simulate a call without picking up the phone.</p>
              <CallSimulator slots={slots} />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Active demo agents</h2>
              <p className="text-slate-400 text-sm mb-5">
                These are the businesses currently loaded.{' '}
                <Link href="/dashboard/demo" className="text-indigo-400 hover:text-indigo-300">Manage →</Link>
              </p>
              <div className="space-y-3">
                {slots.map(slot => {
                  const active = slot.context && !slot.context.includes('demo slot')
                  return (
                    <div key={slot.id} className="flex items-center gap-3 p-4 rounded-xl border border-white/8 bg-slate-900/50">
                      <div className="w-8 h-8 rounded-xl bg-indigo-500/10 flex items-center justify-center font-bold text-indigo-400 text-sm flex-shrink-0">
                        {slot.id}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-white">{slot.name}</div>
                        <div className="text-xs text-slate-500 truncate">{slot.greeting}</div>
                      </div>
                      <Badge color={active ? 'emerald' : 'amber'}>{active ? 'Active' : 'Empty'}</Badge>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="pb-24 px-6">
          <div className="max-w-3xl mx-auto text-center glass rounded-3xl p-12">
            <Bot size={40} className="text-indigo-400 mx-auto mb-4" />
            <h2 className="text-3xl font-bold text-white mb-3">Add your own business</h2>
            <p className="text-slate-400 mb-6 text-sm max-w-md mx-auto">
              Sign up, paste or upload your business info, and your AI agent is live on the demo number in minutes.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth/register"
                className="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold px-8 py-3 rounded-xl transition-all">
                Get Started Free
              </Link>
              <Link href="/dashboard/demo"
                className="border border-white/15 hover:border-white/25 text-white font-medium px-8 py-3 rounded-xl transition-all hover:bg-white/5">
                Go to Demo Dashboard
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}

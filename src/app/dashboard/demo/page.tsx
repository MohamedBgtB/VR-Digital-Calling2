'use client'
import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Upload, FileText, Phone, Pencil, Check, Loader2,
  ChevronDown, ChevronUp, Trash2, RefreshCw, Globe, Bot, Mic,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Toggle } from '@/components/ui/Toggle'

// ─── Types ────────────────────────────────────────────────────────────────────
interface DemoSlot {
  id: string
  name: string
  greeting: string
  language: 'ar' | 'en' | 'both'
  context: string
  updatedAt: string
}

type Lang = 'ar' | 'en' | 'both'

// ─── Slot Card ────────────────────────────────────────────────────────────────
function SlotCard({
  slot,
  onSaved,
}: {
  slot: DemoSlot
  onSaved: (updated: DemoSlot) => void
}) {
  const [open, setOpen]           = useState(false)
  const [mode, setMode]           = useState<'text' | 'upload'>('text')
  const [name, setName]           = useState(slot.name)
  const [greeting, setGreeting]   = useState(slot.greeting)
  const [language, setLanguage]   = useState<Lang>(slot.language)
  const [context, setContext]     = useState(slot.context)
  const [file, setFile]           = useState<File | null>(null)
  const [saving, setSaving]       = useState(false)
  const [saved, setSaved]         = useState(false)
  const [error, setError]         = useState('')
  const [dragOver, setDragOver]   = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const hasContent = context.trim().length > 50 && !context.includes('demo slot')
  const wordCount  = context.trim().split(/\s+/).filter(Boolean).length

  async function handleSave() {
    setSaving(true); setError(''); setSaved(false)
    try {
      if (mode === 'upload' && file) {
        const fd = new FormData()
        fd.append('file', file)
        fd.append('slotId', slot.id)
        fd.append('name', name)
        fd.append('greeting', greeting)
        fd.append('language', language)
        const res  = await fetch('/api/demo-sessions/upload', { method: 'POST', body: fd })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error)
        onSaved(data.slot)
        setContext(data.slot.context)
      } else {
        const res  = await fetch('/api/demo-sessions/slots', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: slot.id, name, greeting, language, context }),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error)
        onSaved(data.slot)
      }
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault(); setDragOver(false)
    const f = e.dataTransfer.files[0]
    if (f) { setFile(f); setMode('upload') }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (f) { setFile(f); setMode('upload') }
  }

  const slotColor = ['#6366f1','#8b5cf6','#06b6d4','#10b981','#f59e0b'][parseInt(slot.id) - 1] ?? '#6366f1'

  return (
    <div className="rounded-2xl border border-white/8 bg-slate-900/60 overflow-hidden">
      {/* Header row */}
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-4 p-4 hover:bg-white/3 transition-all text-left"
      >
        {/* Slot number circle */}
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0"
          style={{ background: `${slotColor}25`, color: slotColor, border: `1px solid ${slotColor}40` }}
        >
          {slot.id}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-white text-sm">{name}</span>
            <Badge color={language === 'both' ? 'indigo' : language === 'ar' ? 'violet' : 'cyan'}>
              {language === 'both' ? 'AR + EN' : language === 'ar' ? 'Arabic' : 'English'}
            </Badge>
            {hasContent
              ? <Badge color="emerald">AI Ready · {wordCount} words</Badge>
              : <Badge color="amber">Needs Content</Badge>
            }
          </div>
          <div className="text-xs text-slate-500 mt-0.5 truncate">{greeting}</div>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="hidden sm:flex items-center gap-1 text-xs text-slate-500">
            <Phone size={11} /> Press {slot.id}
          </div>
          {open
            ? <ChevronUp size={16} className="text-slate-500" />
            : <ChevronDown size={16} className="text-slate-500" />
          }
        </div>
      </button>

      {/* Expanded editor */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-6 pt-2 border-t border-white/5 space-y-4">

              {/* Name + Language + Greeting */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-400 mb-1.5 block">Business Name</label>
                  <input
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="e.g. Al Mourjan Restaurant"
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1.5 block">Language</label>
                  <div className="flex gap-2">
                    {(['both','ar','en'] as Lang[]).map(l => (
                      <button
                        key={l}
                        onClick={() => setLanguage(l)}
                        className={`flex-1 py-2 rounded-xl text-xs font-medium border transition-all ${
                          language === l
                            ? 'bg-indigo-600 border-indigo-500 text-white'
                            : 'border-white/10 text-slate-400 hover:text-white'
                        }`}
                      >
                        {l === 'both' ? 'AR+EN' : l === 'ar' ? 'Arabic' : 'English'}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs text-slate-400 mb-1.5 block">
                    Opening Greeting <span className="text-slate-600">(first thing caller hears)</span>
                  </label>
                  <input
                    value={greeting}
                    onChange={e => setGreeting(e.target.value)}
                    dir={language === 'en' ? 'ltr' : 'rtl'}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Mode tabs */}
              <div className="flex gap-2">
                <button
                  onClick={() => setMode('text')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium border transition-all ${
                    mode === 'text'
                      ? 'bg-indigo-600 border-indigo-500 text-white'
                      : 'border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  <Pencil size={13} /> Paste / Type Text
                </button>
                <button
                  onClick={() => setMode('upload')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium border transition-all ${
                    mode === 'upload'
                      ? 'bg-indigo-600 border-indigo-500 text-white'
                      : 'border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  <Upload size={13} /> Upload PDF / TXT
                </button>
              </div>

              {/* Text mode */}
              {mode === 'text' && (
                <div>
                  <label className="text-xs text-slate-400 mb-1.5 block">
                    Business Knowledge
                    <span className="text-slate-600 ml-2">— everything the AI should know about this business</span>
                  </label>
                  <textarea
                    value={context}
                    onChange={e => setContext(e.target.value)}
                    rows={12}
                    placeholder={`Write or paste anything about the business:

Business Name: My Restaurant
Type: Arabic cuisine
Location: West Bay, Doha

Hours: Daily 12PM – 11PM

Menu:
- Grilled Hammour: 180 QAR
- Mixed Grill: 150 QAR

Services: Dine-in, Takeaway, Catering

FAQ:
- Do you take reservations? Yes, call +974 4444 0000
- Is parking available? Yes, free valet
- Do you deliver? Yes, via Talabat`}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-700 focus:outline-none focus:border-indigo-500 resize-none font-mono leading-relaxed"
                  />
                  <div className="text-xs text-slate-600 mt-1">{wordCount} words · {context.length} chars</div>
                </div>
              )}

              {/* Upload mode */}
              {mode === 'upload' && (
                <div
                  onDragOver={e => { e.preventDefault(); setDragOver(true) }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  onClick={() => fileRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
                    dragOver
                      ? 'border-indigo-500 bg-indigo-500/10'
                      : file
                      ? 'border-emerald-500/50 bg-emerald-500/5'
                      : 'border-white/10 hover:border-indigo-500/50 hover:bg-white/3'
                  }`}
                >
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".pdf,.txt,.md,.doc,.docx"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  {file ? (
                    <div className="flex items-center justify-center gap-3">
                      <FileText size={22} className="text-emerald-400" />
                      <div className="text-left">
                        <div className="text-sm font-medium text-white">{file.name}</div>
                        <div className="text-xs text-slate-500">{(file.size / 1024).toFixed(1)} KB</div>
                      </div>
                      <button
                        onClick={e => { e.stopPropagation(); setFile(null) }}
                        className="ml-2 text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ) : (
                    <div>
                      <Upload size={24} className="text-slate-500 mx-auto mb-2" />
                      <div className="text-sm text-slate-400 mb-1">Drop your file here or click to browse</div>
                      <div className="text-xs text-slate-600">Supports PDF, TXT, Markdown</div>
                    </div>
                  )}
                </div>
              )}

              {/* Error */}
              {error && (
                <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
                  ⚠ {error}
                </div>
              )}

              {/* Save button */}
              <div className="flex items-center justify-between pt-1">
                <div className="text-xs text-slate-600">
                  Caller dials your Twilio number → presses <kbd className="bg-white/8 px-1.5 py-0.5 rounded text-slate-400">{slot.id}</kbd> → this AI answers
                </div>
                <button
                  onClick={handleSave}
                  disabled={saving || (mode === 'text' && !context.trim()) || (mode === 'upload' && !file)}
                  className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all disabled:opacity-50"
                >
                  {saving
                    ? <><Loader2 size={14} className="animate-spin" /> Saving…</>
                    : saved
                    ? <><Check size={14} /> Saved & Live!</>
                    : <><Bot size={14} /> Activate AI</>
                  }
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function DemoDashboardPage() {
  const [slots, setSlots]       = useState<DemoSlot[]>([])
  const [loading, setLoading]   = useState(true)
  // ✅ FIX: start with a static fallback, update after hydration
  const [demoNumber, setDemoNumber] = useState('+974 4444 0000')

  useEffect(() => {
    // Safe to read env vars here — only runs in the browser after hydration
    const phone = process.env.NEXT_PUBLIC_DEMO_PHONE
    if (phone) setDemoNumber(phone)

    fetch('/api/demo-sessions/slots')
      .then(r => r.json())
      .then(d => { setSlots(d.slots); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  function handleSlotSaved(updated: DemoSlot) {
    setSlots(prev => prev.map(s => s.id === updated.id ? updated : s))
  }

  const readyCount = slots.filter(
    s => s.context.trim().length > 50 && !s.context.includes('demo slot')
  ).length

  return (
    <div className="p-6 space-y-6 max-w-4xl">

      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Demo AI Lines</h1>
          <p className="text-slate-400 text-sm mt-1">
            One Twilio number · {slots.length} AI agents · each trained on different business data
          </p>
        </div>
        <button
          onClick={() => { setLoading(true); fetch('/api/demo-sessions/slots').then(r=>r.json()).then(d=>{setSlots(d.slots);setLoading(false)}) }}
          className="flex items-center gap-2 text-sm border border-white/10 text-slate-400 hover:text-white px-4 py-2 rounded-xl transition-all"
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* How it works banner */}
      <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-5">
        <div className="flex flex-col sm:flex-row items-start gap-4">
          <div className="flex-1 space-y-2">
            <div className="text-sm font-semibold text-white flex items-center gap-2">
              <Phone size={15} className="text-indigo-400" /> How the demo line works
            </div>
            <ol className="text-xs text-slate-400 space-y-1 list-decimal list-inside leading-relaxed">
              <li>Customer calls your single Twilio number</li>
              <li>AI says: <em className="text-slate-300">"Press 1 for Restaurant, Press 2 for Clinic…"</em></li>
              <li>Customer presses a number</li>
              <li>AI reads the business knowledge you loaded below</li>
              <li>AI has a full natural conversation in Arabic or English</li>
            </ol>
          </div>
          <div className="flex-shrink-0 text-center">
            <div className="text-xs text-slate-500 mb-1">Demo number</div>
            <div className="text-xl font-bold font-mono text-white bg-slate-900 border border-white/10 rounded-xl px-5 py-3">
              {demoNumber}
            </div>
            <div className="flex items-center justify-center gap-1 mt-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot" />
              <span className="text-xs text-emerald-400">{readyCount} of {slots.length} slots active</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Active Slots',    value: readyCount,           color: '#10b981' },
          { label: 'Empty Slots',     value: slots.length - readyCount, color: '#f59e0b' },
          { label: 'Total Slots',     value: slots.length,         color: '#6366f1' },
        ].map(s => (
          <div key={s.label} className="rounded-2xl border border-white/8 bg-slate-900/50 p-4 text-center">
            <div className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</div>
            <div className="text-xs text-slate-500 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Slot cards */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 size={24} className="animate-spin text-indigo-400" />
        </div>
      ) : (
        <div className="space-y-3">
          {slots.map(slot => (
            <SlotCard key={slot.id} slot={slot} onSaved={handleSlotSaved} />
          ))}
        </div>
      )}

      {/* Tips */}
      <Card>
        <CardHeader><CardTitle>Tips for best AI results</CardTitle></CardHeader>
        <CardContent className="space-y-2.5">
          {[
            ['Include opening hours', 'The most common customer question. Be specific: "Sat–Thu 9AM–9PM, Fri 2PM–9PM"'],
            ['List services with prices', 'Customers ask about prices constantly. Include exact QAR amounts.'],
            ['Add FAQ answers', 'Think of the top 10 questions you get called about and answer them.'],
            ['Add a booking process', 'Explain exactly how customers can book, reserve, or order.'],
            ['Include your WhatsApp number', 'The AI can direct callers to WhatsApp for follow-up.'],
          ].map(([title, desc]) => (
            <div key={title} className="flex items-start gap-3 p-3 rounded-xl bg-white/3 border border-white/5">
              <Check size={14} className="text-indigo-400 mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-xs font-semibold text-white">{title}</div>
                <div className="text-xs text-slate-500 mt-0.5">{desc}</div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

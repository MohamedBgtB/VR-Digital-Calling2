/**
 * Business Setup Page
 * This is where the owner tells the AI everything about their business.
 * This data becomes the AI's "brain" — it's injected into every call.
 */
'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Save, Bot, Globe, Phone, Clock, Utensils, ChevronDown, ChevronUp, CheckCircle, Loader } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Toggle } from '@/components/ui/Toggle'

// ─── Sections the business owner fills in ────────────────────────────────────
const TEMPLATE_SECTIONS = [
  {
    id: 'basic',
    label: 'Basic Info',
    icon: Bot,
    color: '#6366f1',
    fields: [
      { key: 'businessName',    label: 'Business Name',           placeholder: 'Al Mourjan Restaurant', type: 'text' },
      { key: 'businessType',    label: 'Type of Business',        placeholder: 'Restaurant / Café / Clinic / Real Estate...', type: 'text' },
      { key: 'location',        label: 'Location / Address',      placeholder: 'West Bay, Doha, Qatar', type: 'text' },
      { key: 'website',         label: 'Website (optional)',      placeholder: 'https://almourjan.qa', type: 'text' },
    ],
  },
  {
    id: 'hours',
    label: 'Working Hours',
    icon: Clock,
    color: '#06b6d4',
    fields: [
      { key: 'hoursWeekdays',   label: 'Weekday Hours',           placeholder: 'Sunday–Thursday: 12PM–11PM', type: 'text' },
      { key: 'hoursWeekends',   label: 'Weekend Hours',           placeholder: 'Friday–Saturday: 12PM–12AM', type: 'text' },
      { key: 'closedDays',      label: 'Closed Days / Holidays',  placeholder: 'Closed on Eid Al-Fitr', type: 'text' },
    ],
  },
  {
    id: 'services',
    label: 'Services / Products',
    icon: Utensils,
    color: '#8b5cf6',
    fields: [
      { key: 'mainServices',    label: 'Main Services or Products',       placeholder: 'Dine-in, Takeaway, Catering, Private Events', type: 'textarea' },
      { key: 'popularItems',    label: 'Popular / Signature Items',       placeholder: 'Grilled Hammour, Mixed Grill, Seafood Platter', type: 'textarea' },
      { key: 'pricing',         label: 'Price Range or Key Prices',       placeholder: 'Average meal: 80–150 QAR per person', type: 'text' },
      { key: 'specialOffers',   label: 'Current Offers / Promotions',     placeholder: 'Friday brunch 12PM–4PM at 150 QAR per person', type: 'textarea' },
    ],
  },
  {
    id: 'contact',
    label: 'Contact & Booking',
    icon: Phone,
    color: '#10b981',
    fields: [
      { key: 'bookingProcess',  label: 'How to Book / Reserve',           placeholder: 'Call us or WhatsApp +974 4444 0000', type: 'textarea' },
      { key: 'whatsapp',        label: 'WhatsApp Number',                  placeholder: '+974 5512 3456', type: 'text' },
      { key: 'email',           label: 'Email Address',                    placeholder: 'info@almourjan.qa', type: 'text' },
      { key: 'humanPhone',      label: 'Human Staff Number (for transfer)', placeholder: '+974 5512 3456', type: 'text' },
    ],
  },
  {
    id: 'faqs',
    label: 'Frequently Asked Questions',
    icon: Globe,
    color: '#f59e0b',
    fields: [
      { key: 'faq1', label: 'Q: Do you have parking?',             placeholder: 'Yes, free valet parking is available at the main entrance.', type: 'text' },
      { key: 'faq2', label: 'Q: Do you accept cards?',             placeholder: 'Yes, we accept Visa, Mastercard, and Qatar Pay.', type: 'text' },
      { key: 'faq3', label: 'Q: Is there vegetarian food?',        placeholder: 'Yes, we have a full vegetarian menu available.', type: 'text' },
      { key: 'faq4', label: 'Q: Do you do home delivery?',         placeholder: 'Yes, we deliver within West Bay via Talabat and Snoonu.', type: 'text' },
      { key: 'faq5', label: 'Custom FAQ (your question)',           placeholder: 'Q: ... A: ...', type: 'textarea' },
      { key: 'faq6', label: 'Custom FAQ 2',                        placeholder: 'Q: ... A: ...', type: 'textarea' },
    ],
  },
]

// ─── Build the AI context string from form data ───────────────────────────────
function buildAiContext(form: Record<string, string>): string {
  return `
BUSINESS: ${form.businessName || 'N/A'}
TYPE: ${form.businessType || 'N/A'}
LOCATION: ${form.location || 'N/A'}
WEBSITE: ${form.website || 'N/A'}

WORKING HOURS:
- Weekdays: ${form.hoursWeekdays || 'N/A'}
- Weekends: ${form.hoursWeekends || 'N/A'}
- Closed: ${form.closedDays || 'N/A'}

SERVICES / PRODUCTS:
${form.mainServices || 'N/A'}

POPULAR ITEMS:
${form.popularItems || 'N/A'}

PRICING:
${form.pricing || 'N/A'}

CURRENT OFFERS:
${form.specialOffers || 'N/A'}

HOW TO BOOK:
${form.bookingProcess || 'N/A'}
WhatsApp: ${form.whatsapp || 'N/A'}
Email: ${form.email || 'N/A'}
Transfer number: ${form.humanPhone || 'N/A'}

FREQUENTLY ASKED QUESTIONS:
${form.faq1 ? `- ${form.faq1}` : ''}
${form.faq2 ? `- ${form.faq2}` : ''}
${form.faq3 ? `- ${form.faq3}` : ''}
${form.faq4 ? `- ${form.faq4}` : ''}
${form.faq5 ? `- ${form.faq5}` : ''}
${form.faq6 ? `- ${form.faq6}` : ''}
`.trim()
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function SetupPage() {
  const [form, setForm] = useState<Record<string, string>>({})
  const [greetingAr, setGreetingAr] = useState('مرحباً بكم، كيف يمكنني مساعدتكم اليوم؟')
  const [greetingEn, setGreetingEn] = useState('Hello! How can I help you today?')
  const [language, setLanguage] = useState<'both' | 'arabic' | 'english'>('both')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [openSections, setOpenSections] = useState<string[]>(['basic'])
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [preview, setPreview] = useState(false)

  function toggleSection(id: string) {
    setOpenSections(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    )
  }

  function setField(key: string, value: string) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  async function handleSave() {
    setSaving(true)
    setSaved(false)

    const aiContext = buildAiContext(form)

    try {
      const res = await fetch('/api/business/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name:         form.businessName,
          phone:        phoneNumber,
          greeting_ar:  greetingAr,
          greeting_en:  greetingEn,
          language,
          ai_context:   aiContext,
        }),
      })

      if (res.ok) {
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
      } else {
        alert('Save failed. Check the console.')
      }
    } catch (err) {
      console.error(err)
      alert('Error saving. Is Supabase configured?')
    } finally {
      setSaving(false)
    }
  }

  const aiPreview = buildAiContext(form)

  return (
    <div className="p-6 space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">AI Agent Setup</h1>
          <p className="text-slate-400 text-sm mt-1">
            Fill in your business information below. The AI will use this as its brain to answer all customer calls.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setPreview(!preview)}
            className="text-sm border border-white/10 text-slate-400 hover:text-white px-4 py-2 rounded-xl transition-all"
          >
            {preview ? 'Hide' : 'Preview'} AI Context
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-sm font-semibold px-5 py-2 rounded-xl transition-all disabled:opacity-60"
          >
            {saving ? <Loader size={15} className="animate-spin" /> : saved ? <CheckCircle size={15} /> : <Save size={15} />}
            {saving ? 'Saving...' : saved ? 'Saved!' : 'Save & Activate'}
          </button>
        </div>
      </div>

      {/* How it works banner */}
      <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-4">
        <div className="flex items-start gap-3">
          <Bot size={20} className="text-indigo-400 flex-shrink-0 mt-0.5" />
          <div>
            <div className="text-sm font-semibold text-white mb-1">How this works</div>
            <div className="text-xs text-slate-400 leading-relaxed">
              Everything you fill in below becomes your AI agent's knowledge. When a customer calls, the AI reads all of this and answers their questions naturally — in Arabic or English. The more detail you provide, the smarter your AI will be.
            </div>
          </div>
        </div>
      </div>

      {/* Twilio Number + Language */}
      <Card>
        <CardHeader><CardTitle>Agent Configuration</CardTitle></CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-5">
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block">Phone Number (Telnyx)</label>
            <input
              value={phoneNumber}
              onChange={e => setPhoneNumber(e.target.value)}
              placeholder="+97444440000"
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-mono"
            />
            <p className="text-xs text-slate-600 mt-1">Your Telnyx +974 Qatar number</p>
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block">Response Language</label>
            <div className="flex gap-2">
              {(['both', 'arabic', 'english'] as const).map(l => (
                <button
                  key={l}
                  onClick={() => setLanguage(l)}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-medium border transition-all capitalize ${
                    language === l
                      ? 'bg-indigo-600 border-indigo-500 text-white'
                      : 'border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {l === 'both' ? 'AR + EN' : l === 'arabic' ? 'Arabic' : 'English'}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block">Arabic Greeting (first thing caller hears)</label>
            <input
              value={greetingAr}
              onChange={e => setGreetingAr(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              dir="rtl"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block">English Greeting</label>
            <input
              value={greetingEn}
              onChange={e => setGreetingEn(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
        </CardContent>
      </Card>

      {/* Accordion sections */}
      <div className="space-y-3">
        {TEMPLATE_SECTIONS.map(section => {
          const isOpen = openSections.includes(section.id)
          const filled = section.fields.filter(f => form[f.key]?.trim()).length
          return (
            <div key={section.id} className="rounded-2xl border border-white/8 bg-slate-900/50 overflow-hidden">
              <button
                onClick={() => toggleSection(section.id)}
                className="w-full flex items-center gap-4 p-4 text-left hover:bg-white/3 transition-all"
              >
                <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: `${section.color}20` }}>
                  <section.icon size={16} style={{ color: section.color }} />
                </div>
                <span className="font-medium text-white text-sm flex-1">{section.label}</span>
                <Badge color={filled === section.fields.length ? 'emerald' : filled > 0 ? 'amber' : 'slate'}>
                  {filled}/{section.fields.length} filled
                </Badge>
                {isOpen ? <ChevronUp size={16} className="text-slate-500" /> : <ChevronDown size={16} className="text-slate-500" />}
              </button>

              {isOpen && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-5 pb-5">
                  <div className="grid sm:grid-cols-2 gap-4 pt-2">
                    {section.fields.map(field => (
                      <div key={field.key} className={field.type === 'textarea' ? 'sm:col-span-2' : ''}>
                        <label className="text-xs text-slate-400 mb-1.5 block">{field.label}</label>
                        {field.type === 'textarea' ? (
                          <textarea
                            value={form[field.key] ?? ''}
                            onChange={e => setField(field.key, e.target.value)}
                            placeholder={field.placeholder}
                            rows={3}
                            className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 resize-none"
                          />
                        ) : (
                          <input
                            value={form[field.key] ?? ''}
                            onChange={e => setField(field.key, e.target.value)}
                            placeholder={field.placeholder}
                            className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          )
        })}
      </div>

      {/* AI Context Preview */}
      {preview && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card>
            <CardHeader>
              <CardTitle>AI Context Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-slate-500 mb-3">This is exactly what the AI reads before answering every customer call:</p>
              <pre className="bg-slate-950 border border-white/8 rounded-xl p-4 text-xs text-slate-300 font-mono whitespace-pre-wrap overflow-auto max-h-80 leading-relaxed">
                {aiPreview || '← Fill in the sections above to see the AI context'}
              </pre>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Save button bottom */}
      <div className="flex justify-end pb-6">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold px-8 py-3 rounded-xl transition-all disabled:opacity-60"
        >
          {saving ? <Loader size={16} className="animate-spin" /> : saved ? <CheckCircle size={16} /> : <Save size={16} />}
          {saving ? 'Saving...' : saved ? 'Saved & Live!' : 'Save & Activate Agent'}
        </button>
      </div>
    </div>
  )
}

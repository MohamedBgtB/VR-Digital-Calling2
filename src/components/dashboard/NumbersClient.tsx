'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Phone, Plus, ChevronDown, ChevronUp,
  Check, Loader2, Trash2, RefreshCw,
  Zap, AlertCircle, CheckCircle2,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'

interface PhoneNumber {
  id: string
  number: string
  carrier: string
  status: string
  forward_to?: string
  business_id?: string
  agent_id?: string
  businesses?: { name: string }
  agents?: { name: string }
  provision_status?: string
}

export function NumbersClient({
  initialNumbers, businesses, agents,
}: {
  initialNumbers: any[]
  businesses: any[]
  agents: any[]
}) {
  const [numbers, setNumbers]       = useState<PhoneNumber[]>(initialNumbers)
  const [adding, setAdding]         = useState(false)
  const [saving, setSaving]         = useState(false)
  const [deleting, setDeleting]     = useState<string | null>(null)
  const [testing, setTesting]       = useState<string | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [provisionMsg, setProvisionMsg] = useState<{ type: 'success' | 'warn'; text: string } | null>(null)

  // Form
  const [newNumber,  setNewNumber]  = useState('')
  const [bizId,      setBizId]      = useState(businesses[0]?.id ?? '')
  const [agentId,    setAgentId]    = useState(agents[0]?.id ?? '')
  const [forwardTo,  setForwardTo]  = useState('')
  const [carrier,    setCarrier]    = useState('Telnyx')
  const [error,      setError]      = useState('')

  async function handleAdd() {
    setError(''); setProvisionMsg(null)
    if (!newNumber.trim()) { setError('Phone number is required'); return }
    if (!bizId)            { setError('Select a business first'); return }
    setSaving(true)
    try {
      const res  = await fetch('/api/numbers', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          number:      newNumber.trim(),
          carrier,
          business_id: bizId       || null,
          agent_id:    agentId     || null,
          forward_to:  forwardTo.trim() || null,
          status:      'active',
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)

      setNumbers(prev => [data.number, ...prev])
      setAdding(false)
      setNewNumber('')
      setForwardTo('')

      // Show provisioning result
      if (data.provisioned) {
        setProvisionMsg({ type: 'success', text: `✅ ${newNumber.trim()} is live! The AI will answer calls automatically.` })
      } else if (data.provision_error) {
        setProvisionMsg({ type: 'warn',    text: `⚠️ Number saved but Telnyx auto-config failed: ${data.provision_error}` })
      } else {
        setProvisionMsg({ type: 'success', text: `Number saved. Configure your carrier to forward calls to the webhook.` })
      }
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string, number: string) {
    if (!confirm(`Remove ${number}? The AI will stop answering calls on this number.`)) return
    setDeleting(id)
    await fetch(`/api/numbers/${id}`, { method: 'DELETE' })
    setNumbers(prev => prev.filter(n => n.id !== id))
    setDeleting(null)
  }

  async function handleToggle(n: PhoneNumber) {
    const status = n.status === 'active' ? 'paused' : 'active'
    await fetch(`/api/numbers/${n.id}`, {
      method:  'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    setNumbers(prev => prev.map(x => x.id === n.id ? { ...x, status } : x))
  }

  async function handleTest(n: PhoneNumber) {
    setTesting(n.id)
    const res  = await fetch('/api/numbers/test', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ number_id: n.id }),
    })
    const data = await res.json()
    alert(res.ok ? `✅ ${data.message}` : `❌ ${data.error}`)
    setTesting(null)
  }

  const activeCount = numbers.filter(n => n.status === 'active').length

  return (
    <div className="p-6 space-y-6 max-w-4xl">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Phone Numbers</h1>
          <p className="text-slate-400 text-sm mt-1">
            {activeCount} active · {numbers.length} total
          </p>
        </div>
        <button
          onClick={() => { setAdding(!adding); setError(''); setProvisionMsg(null) }}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-all"
        >
          <Plus size={16} />
          {adding ? 'Cancel' : 'Add Number'}
        </button>
      </div>

      {/* Provision result banner */}
      <AnimatePresence>
        {provisionMsg && (
          <motion.div
            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className={`flex items-start gap-3 rounded-2xl border p-4 text-sm ${
              provisionMsg.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
                : 'bg-amber-500/10 border-amber-500/20 text-amber-300'
            }`}
          >
            {provisionMsg.type === 'success'
              ? <CheckCircle2 size={18} className="flex-shrink-0 mt-0.5" />
              : <AlertCircle  size={18} className="flex-shrink-0 mt-0.5" />
            }
            <span>{provisionMsg.text}</span>
            <button onClick={() => setProvisionMsg(null)} className="ml-auto text-current opacity-60 hover:opacity-100">✕</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add form */}
      <AnimatePresence>
        {adding && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <Card glow>
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-9 h-9 rounded-xl bg-indigo-500/20 flex items-center justify-center">
                    <Zap size={16} className="text-indigo-400" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white">Connect a Phone Number</h2>
                    <p className="text-xs text-slate-500">We automatically configure everything on Telnyx — no manual steps needed.</p>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">

                  {/* Number */}
                  <div className="sm:col-span-2">
                    <label className="text-xs text-slate-400 mb-1.5 block">
                      Phone Number
                      <span className="text-slate-600 ml-1">(must be in your Telnyx account)</span>
                    </label>
                    <input
                      value={newNumber}
                      onChange={e => setNewNumber(e.target.value)}
                      placeholder="+974 XXXX XXXX"
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-sm text-white font-mono placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  {/* Business */}
                  <div>
                    <label className="text-xs text-slate-400 mb-1.5 block">Business</label>
                    {businesses.length === 0 ? (
                      <div className="text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3">
                        ⚠ No businesses yet.{' '}
                        <a href="/dashboard/setup" className="underline">Go to AI Setup first →</a>
                      </div>
                    ) : (
                      <select value={bizId} onChange={e => setBizId(e.target.value)}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500">
                        {businesses.map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}
                      </select>
                    )}
                  </div>

                  {/* Agent */}
                  <div>
                    <label className="text-xs text-slate-400 mb-1.5 block">AI Agent</label>
                    {agents.length === 0 ? (
                      <div className="text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3">
                        ⚠ No agents yet.{' '}
                        <a href="/dashboard/agents" className="underline">Create an agent first →</a>
                      </div>
                    ) : (
                      <select value={agentId} onChange={e => setAgentId(e.target.value)}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500">
                        {agents.map((a: any) => <option key={a.id} value={a.id}>{a.name}</option>)}
                      </select>
                    )}
                  </div>

                  {/* Carrier */}
                  <div>
                    <label className="text-xs text-slate-400 mb-1.5 block">Provider</label>
                    <select value={carrier} onChange={e => setCarrier(e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500">
                      <option>Telnyx</option>
                      <option>Ooredoo Qatar</option>
                      <option>Vodafone Qatar</option>
                      <option>Other</option>
                    </select>
                  </div>

                  {/* Human fallback */}
                  <div>
                    <label className="text-xs text-slate-400 mb-1.5 block">
                      Human Fallback
                      <span className="text-slate-600 ml-1">(optional)</span>
                    </label>
                    <input
                      value={forwardTo}
                      onChange={e => setForwardTo(e.target.value)}
                      placeholder="+974 5512 3456"
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white font-mono placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* What happens next */}
                <div className="mt-5 rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4">
                  <div className="text-xs font-medium text-indigo-300 mb-2">What happens when you click Connect:</div>
                  <ol className="space-y-1.5">
                    {[
                      'We find your number in your Telnyx account',
                      'We create an AI voice app and link it to our system',
                      'We assign your number to that app automatically',
                      'Your AI agent starts answering calls on that number',
                    ].map((step, i) => (
                      <li key={i} className="flex items-center gap-2 text-xs text-slate-400">
                        <span className="w-4 h-4 rounded-full bg-indigo-500/30 text-indigo-300 text-[10px] font-bold flex items-center justify-center flex-shrink-0">
                          {i + 1}
                        </span>
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>

                {error && (
                  <div className="mt-4 text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-3 flex items-start gap-2">
                    <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />
                    {error}
                  </div>
                )}

                <div className="flex gap-3 mt-5">
                  <button
                    onClick={handleAdd}
                    disabled={saving || !newNumber.trim() || !bizId}
                    className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-sm font-semibold px-6 py-2.5 rounded-xl transition-all disabled:opacity-50"
                  >
                    {saving
                      ? <><Loader2 size={14} className="animate-spin" /> Connecting…</>
                      : <><Zap size={14} /> Connect &amp; Activate</>
                    }
                  </button>
                  <button
                    onClick={() => { setAdding(false); setError('') }}
                    className="border border-white/10 text-slate-400 hover:text-white text-sm px-5 py-2.5 rounded-xl transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Numbers list */}
      {numbers.length === 0 && !adding ? (
        <div className="text-center py-24">
          <Phone size={44} className="text-slate-700 mx-auto mb-4" />
          <p className="text-slate-400 font-medium">No numbers connected yet</p>
          <p className="text-slate-600 text-xs mt-1 max-w-xs mx-auto">
            Add a Qatar number from Telnyx and the AI will start answering calls immediately.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {numbers.map((n: any) => (
            <motion.div key={n.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-white/8 bg-slate-900/60 overflow-hidden">

              {/* Main row */}
              <div className="flex items-center gap-4 p-4">
                <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 transition-colors ${
                  n.status === 'active' ? 'bg-emerald-400 pulse-dot' : 'bg-slate-600'
                }`} />
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center flex-shrink-0">
                  <Phone size={16} className="text-indigo-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold font-mono text-white text-sm">{n.number}</span>
                    <Badge color={n.status === 'active' ? 'emerald' : 'amber'}>{n.status}</Badge>
                    {n.provision_status === 'auto' && (
                      <Badge color="indigo">Auto-configured</Badge>
                    )}
                    <Badge color="slate">{n.carrier}</Badge>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {n.businesses?.name ?? '—'}
                    {n.agents?.name ? ` · ${n.agents.name}` : ''}
                    {n.forward_to ? ` · Fallback: ${n.forward_to}` : ''}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => handleTest(n)}
                    disabled={testing === n.id || n.status !== 'active'}
                    title="Make a test call to verify setup"
                    className="hidden sm:flex items-center gap-1.5 text-xs border border-white/10 text-slate-400 hover:text-white px-3 py-1.5 rounded-lg transition-all disabled:opacity-40"
                  >
                    {testing === n.id
                      ? <><Loader2 size={12} className="animate-spin" /> Testing…</>
                      : <><RefreshCw size={12} /> Test</>
                    }
                  </button>
                  <button
                    onClick={() => handleToggle(n)}
                    className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                      n.status === 'active'
                        ? 'bg-rose-500/10 text-rose-400 border-rose-500/20 hover:bg-rose-500/20'
                        : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                    }`}
                  >
                    {n.status === 'active' ? 'Pause' : 'Resume'}
                  </button>
                  <button
                    onClick={() => setExpandedId(expandedId === n.id ? null : n.id)}
                    className="p-1.5 text-slate-500 hover:text-white transition-colors"
                  >
                    {expandedId === n.id ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>
                </div>
              </div>

              {/* Expanded details */}
              <AnimatePresence>
                {expandedId === n.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden border-t border-white/5"
                  >
                    <div className="p-5 space-y-4">
                      <div className="grid sm:grid-cols-3 gap-3 text-xs">
                        {[
                          ['Number',   n.number],
                          ['Business', n.businesses?.name ?? '—'],
                          ['Agent',    n.agents?.name ?? '—'],
                          ['Carrier',  n.carrier],
                          ['Status',   n.status],
                          ['Setup',    n.provision_status === 'auto' ? 'Auto-configured ✓' : 'Manual'],
                        ].map(([k, v]) => (
                          <div key={k} className="rounded-xl bg-white/3 border border-white/5 p-3">
                            <div className="text-slate-500 mb-0.5">{k}</div>
                            <div className="text-white font-medium">{v}</div>
                          </div>
                        ))}
                      </div>

                      {n.provision_status !== 'auto' && n.carrier === 'Telnyx' && (
                        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-xs text-amber-300">
                          <div className="font-medium mb-1">⚠ Manual setup required</div>
                          In Telnyx Console → Phone Numbers → select this number → assign to TeXML App with webhook:
                          <code className="block mt-1 bg-slate-950 rounded px-2 py-1 text-emerald-300 font-mono break-all">
                            {typeof window !== 'undefined' ? window.location.origin : ''}/api/telnyx/voice
                          </code>
                        </div>
                      )}

                      <button
                        onClick={() => handleDelete(n.id, n.number)}
                        disabled={deleting === n.id}
                        className="flex items-center gap-2 text-xs text-rose-400 hover:text-rose-300 transition-colors"
                      >
                        {deleting === n.id
                          ? <><Loader2 size={12} className="animate-spin" /> Removing…</>
                          : <><Trash2 size={12} /> Remove this number</>
                        }
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      )}

      {/* Info cards */}
      <div className="grid sm:grid-cols-2 gap-4 pt-2">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                <Zap size={13} className="text-emerald-400" />
              </div>
              <span className="text-sm font-semibold text-white">Buy from Telnyx</span>
              <Badge color="emerald">Recommended</Badge>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-3">
              Buy a +974 Qatar number on Telnyx for ~1–2 QAR/month. Add it here and we configure everything automatically in seconds.
            </p>
            <a href="https://portal.telnyx.com/#/app/numbers/search-numbers"
              target="_blank" rel="noopener"
              className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
              Search Qatar numbers on Telnyx →
            </a>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-violet-500/20 flex items-center justify-center">
                <Phone size={13} className="text-violet-400" />
              </div>
              <span className="text-sm font-semibold text-white">Keep Existing Number</span>
              <Badge color="violet">Advanced</Badge>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Already have an Ooredoo or Vodafone Qatar number? Set up call forwarding in your carrier settings to forward to a Telnyx SIP endpoint. Your customers call the same number as always.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

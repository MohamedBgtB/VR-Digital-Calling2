'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Bot, Loader2 } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Toggle } from '@/components/ui/Toggle'

export function AgentsClient({ initialAgents, businesses }: { initialAgents: any[], businesses: any[] }) {
  const [agents, setAgents]       = useState(initialAgents)
  const [creating, setCreating]   = useState(false)
  const [saving, setSaving]       = useState(false)
  const [arabic, setArabic]       = useState(true)
  const [english, setEnglish]     = useState(true)
  const [handoff, setHandoff]     = useState(true)
  const [selectedVoice, setVoice] = useState('Polly.Zeina')
  const [name, setName]           = useState('')
  const [bizId, setBizId]         = useState(businesses[0]?.id ?? '')
  const [greeting, setGreeting]   = useState('مرحباً، كيف يمكنني مساعدتكم؟')

  const voices = ['Polly.Zeina (Arabic)', 'Polly.Joanna (English)', 'Polly.Amy (British)', 'Polly.Salli (US)']

  async function handleCreate() {
    if (!name.trim()) return
    setSaving(true)
    try {
      const res = await fetch('/api/agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name, business_id: bizId || undefined,
          voice: selectedVoice.split(' ')[0],
          languages: [...(arabic ? ['AR'] : []), ...(english ? ['EN'] : [])],
          greeting,
        }),
      })
      const data = await res.json()
      if (res.ok) { setAgents(prev => [data.agent, ...prev]); setCreating(false); setName('') }
    } finally { setSaving(false) }
  }

  async function toggleStatus(id: string, current: string) {
    const newStatus = current === 'active' ? 'paused' : 'active'
    await fetch(`/api/agents/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: newStatus }) })
    setAgents(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a))
  }

  const resolution = (a: any) => a.calls_total > 0 ? Math.round((a.calls_resolved / a.calls_total) * 100) : 0

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">AI Agents</h1>
          <p className="text-slate-400 text-sm mt-1">{agents.length} agents configured</p>
        </div>
        <button onClick={() => setCreating(!creating)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-all">
          <Plus size={16} />{creating ? 'Cancel' : 'New Agent'}
        </button>
      </div>

      {creating && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <Card glow>
            <CardContent className="p-6">
              <h2 className="text-lg font-bold text-white mb-5">Create New AI Agent</h2>
              <div className="grid md:grid-cols-2 gap-5">
                <div>
                  <label className="text-xs text-slate-400 mb-1.5 block">Agent Name</label>
                  <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Nour"
                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500" />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1.5 block">Business</label>
                  <select value={bizId} onChange={e => setBizId(e.target.value)}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500">
                    {businesses.length === 0 && <option value="">— Add a business first in AI Setup —</option>}
                    {businesses.map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="text-xs text-slate-400 mb-1.5 block">Greeting</label>
                  <input value={greeting} onChange={e => setGreeting(e.target.value)}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500" />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-2 block">Voice</label>
                  <div className="grid grid-cols-2 gap-2">
                    {voices.map(v => (
                      <button key={v} onClick={() => setVoice(v)}
                        className={`text-left p-3 rounded-xl border text-xs transition-all ${selectedVoice === v ? 'border-indigo-500 bg-indigo-500/10 text-white' : 'border-white/10 text-slate-400 hover:border-white/20'}`}>
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-slate-400 mb-3 block">Languages</label>
                    <div className="space-y-2">
                      <Toggle checked={arabic} onChange={setArabic} label="Arabic (عربي)" />
                      <Toggle checked={english} onChange={setEnglish} label="English" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 mb-3 block">Human Handoff</label>
                    <Toggle checked={handoff} onChange={setHandoff} label="Transfer if confidence < 70%" />
                  </div>
                </div>
              </div>
              <div className="flex gap-3 mt-5">
                <button onClick={handleCreate} disabled={saving || !name.trim()}
                  className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-all disabled:opacity-50">
                  {saving && <Loader2 size={14} className="animate-spin" />}
                  {saving ? 'Creating…' : 'Create Agent'}
                </button>
                <button onClick={() => setCreating(false)} className="border border-white/10 text-slate-400 hover:text-white text-sm px-5 py-2.5 rounded-xl transition-all">Cancel</button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {agents.length === 0 && !creating ? (
        <div className="text-center py-20 text-slate-500 text-sm">
          No agents yet. Click "New Agent" to create your first AI agent.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {agents.map((agent: any, i: number) => (
            <motion.div key={agent.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} whileHover={{ y: -2 }}>
              <Card>
                <CardContent>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                        <Bot size={18} className="text-indigo-400" />
                      </div>
                      <div>
                        <div className="font-semibold text-white">{agent.name}</div>
                        <div className="text-xs text-slate-500">{agent.businesses?.name ?? '—'}</div>
                      </div>
                    </div>
                    <Badge color={agent.status === 'active' ? 'emerald' : 'amber'}>{agent.status}</Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    {([['Calls', agent.calls_total.toLocaleString('en-US')], ['Resolution', resolution(agent) + '%'], ['Voice', agent.voice]] as [string,string][]).map(([l, v]) => (
                      <div key={l} className="rounded-xl bg-white/3 border border-white/5 p-3 text-center">
                        <div className="text-sm font-bold text-white truncate">{v}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{l}</div>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex gap-1.5">
                      {(agent.languages ?? []).map((l: string) => <Badge key={l} color="indigo">{l}</Badge>)}
                    </div>
                    <button onClick={() => toggleStatus(agent.id, agent.status)}
                      className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${agent.status === 'active' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'}`}>
                      {agent.status === 'active' ? 'Pause' : 'Resume'}
                    </button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}

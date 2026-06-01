'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Square, X } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Waveform } from '@/components/ui/Waveform'

const STATUS_COLOR: Record<string, 'emerald' | 'amber' | 'rose'> = {
  Resolved: 'emerald', Transferred: 'amber', Missed: 'rose',
}

function fmt(sec: number) {
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`
}

export function CallLogsClient({ initialLogs }: { initialLogs: any[] }) {
  const [filter, setFilter]           = useState('all')
  const [playing, setPlaying]         = useState<string | null>(null)
  const [openTranscript, setOpen]     = useState<string | null>(null)

  const filtered = initialLogs.filter(l =>
    filter === 'all' || l.status?.toLowerCase() === filter
  )

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Call Logs</h1>
          <p className="text-slate-400 text-sm mt-1">{initialLogs.length} total calls</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {['all', 'resolved', 'transferred', 'missed'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`text-xs px-3 py-1.5 rounded-lg border capitalize transition-all ${filter === f ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-white/10 text-slate-400 hover:text-white'}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <Card>
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-500 text-sm">
            {initialLogs.length === 0
              ? 'No calls yet. Once your Twilio number receives calls, they will appear here.'
              : 'No calls match this filter.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5 bg-white/2">
                  {['Caller', 'Language', 'Duration', 'Status', 'Time', 'Transcript', 'Play'].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(log => (
                  <>
                    <tr key={`row-${log.id}`} className="border-b border-white/3 hover:bg-white/2 transition-colors">
                      <td className="px-5 py-4 font-mono text-xs text-slate-300">{log.caller ?? '—'}</td>
                      <td className="px-5 py-4"><Badge color={log.language === 'Arabic' ? 'indigo' : 'violet'}>{log.language ?? '—'}</Badge></td>
                      <td className="px-5 py-4 text-xs text-slate-400">{log.duration_sec ? fmt(log.duration_sec) : '—'}</td>
                      <td className="px-5 py-4"><Badge color={STATUS_COLOR[log.status] ?? 'slate'}>{log.status ?? '—'}</Badge></td>
                      <td className="px-5 py-4 text-xs text-slate-500 whitespace-nowrap">
                        {new Date(log.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="px-5 py-4">
                        {log.transcript?.length > 0 && (
                          <button onClick={() => setOpen(openTranscript === log.id ? null : log.id)}
                            className="text-xs text-indigo-400 hover:text-indigo-300">View</button>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        {log.recording_url ? (
                          <button onClick={() => setPlaying(playing === log.id ? null : log.id)}
                            className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${playing === log.id ? 'bg-indigo-600' : 'bg-white/5 hover:bg-white/10'}`}>
                            {playing === log.id ? <Square size={10} /> : <Play size={10} />}
                          </button>
                        ) : <span className="text-xs text-slate-700">—</span>}
                      </td>
                    </tr>
                    {openTranscript === log.id && Array.isArray(log.transcript) && (
                      <tr key={`t-${log.id}`}>
                        <td colSpan={7} className="px-5 pb-4">
                          <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
                            className="rounded-xl border border-white/8 bg-slate-950/60 p-4">
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-xs font-medium text-white">Transcript · {log.caller}</span>
                              <button onClick={() => setOpen(null)} className="text-slate-500 hover:text-white"><X size={14} /></button>
                            </div>
                            <div className="space-y-2 max-h-48 overflow-y-auto">
                              {log.transcript.map((m: any, i: number) => (
                                <div key={i} className={`flex gap-2 ${m.role === 'user' ? 'justify-end' : ''}`}>
                                  <div className={`max-w-sm rounded-xl p-2.5 text-xs leading-relaxed ${m.role === 'assistant' ? 'bg-indigo-500/10 text-slate-300 rounded-tl-none' : 'bg-white/5 text-slate-400 rounded-tr-none'}`}>
                                    {m.content}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </motion.div>
                        </td>
                      </tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}

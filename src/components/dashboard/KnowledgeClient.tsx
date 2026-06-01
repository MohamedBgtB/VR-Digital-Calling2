'use client'
import { useState } from 'react'
import { BookOpen, Upload, Plus, Trash2, Loader2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'

export function KnowledgeClient({ initialDocs, initialFaqs, businesses }: { initialDocs: any[], initialFaqs: any[], businesses: any[] }) {
  const [docs, setDocs]     = useState(initialDocs)
  const [faqs, setFaqs]     = useState(initialFaqs)
  const [newQ, setNewQ]     = useState('')
  const [newA, setNewA]     = useState('')
  const [bizId, setBizId]   = useState(businesses[0]?.id ?? '')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  async function addFaq() {
    if (!newQ.trim() || !newA.trim()) return
    setSaving(true)
    const res  = await fetch('/api/knowledge/faqs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: newQ, answer: newA, business_id: bizId || undefined }),
    })
    const data = await res.json()
    if (res.ok) { setFaqs(prev => [...prev, data.faq]); setNewQ(''); setNewA('') }
    setSaving(false)
  }

  async function deleteFaq(id: string) {
    await fetch(`/api/knowledge/faqs/${id}`, { method: 'DELETE' })
    setFaqs(prev => prev.filter(f => f.id !== id))
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const fd = new FormData()
    fd.append('file', file)
    fd.append('business_id', bizId)
    const res  = await fetch('/api/knowledge/upload', { method: 'POST', body: fd })
    const data = await res.json()
    if (res.ok) setDocs(prev => [data.doc, ...prev])
    setUploading(false)
    e.target.value = ''
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Knowledge Base</h1>
          <p className="text-slate-400 text-sm mt-1">Documents and FAQs your AI agents know</p>
        </div>
        <label className={`flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-all cursor-pointer ${uploading ? 'opacity-70 pointer-events-none' : ''}`}>
          {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
          {uploading ? 'Uploading…' : 'Upload Document'}
          <input type="file" accept=".pdf,.txt,.md" onChange={handleUpload} className="hidden" />
        </label>
      </div>

      {businesses.length > 1 && (
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400">Adding to:</span>
          <select value={bizId} onChange={e => setBizId(e.target.value)}
            className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500">
            {businesses.map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Documents ({docs.length})</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {docs.length === 0 ? (
              <p className="text-xs text-slate-600 py-4 text-center">No documents yet. Upload a PDF or TXT file.</p>
            ) : docs.map((doc: any) => (
              <div key={doc.id} className="flex items-center gap-3 p-3 rounded-xl border border-white/5 hover:border-white/10 transition-all">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center flex-shrink-0">
                  <BookOpen size={14} className="text-indigo-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-white truncate">{doc.file_name}</div>
                  <div className="text-xs text-slate-500">{doc.file_size_kb} KB · {doc.businesses?.name ?? '—'}</div>
                </div>
                <Badge color={doc.status === 'trained' ? 'emerald' : 'amber'}>{doc.status}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>FAQs ({faqs.length})</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2 mb-4 max-h-52 overflow-y-auto">
              {faqs.length === 0 ? (
                <p className="text-xs text-slate-600 py-2 text-center">No FAQs yet.</p>
              ) : faqs.map((f: any) => (
                <div key={f.id} className="flex items-start gap-2 p-3 rounded-xl border border-white/5 hover:border-white/10 transition-all group">
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium text-white">{f.question}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{f.answer}</div>
                  </div>
                  <button onClick={() => deleteFaq(f.id)}
                    className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-rose-400 transition-all">
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
            <div className="border-t border-white/5 pt-4 space-y-2">
              <div className="text-xs text-slate-400 font-medium">Add FAQ</div>
              <input value={newQ} onChange={e => setNewQ(e.target.value)} placeholder="Question…"
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500" />
              <input value={newA} onChange={e => setNewA(e.target.value)} placeholder="Answer…"
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500" />
              <button onClick={addFaq} disabled={saving || !newQ.trim() || !newA.trim()}
                className="flex items-center gap-2 text-sm bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg transition-all disabled:opacity-50">
                {saving ? <Loader2 size={13} className="animate-spin" /> : <Plus size={13} />}
                Add FAQ
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

import { Suspense } from 'react'
import { getKnowledgeDocs, getFaqs, getBusinesses } from '@/lib/db'
import { KnowledgeClient } from '@/components/dashboard/KnowledgeClient'

async function KnowledgeContent() {
  const [docs, faqs, businesses] = await Promise.all([
    getKnowledgeDocs().catch(() => []),
    getFaqs().catch(() => []),
    getBusinesses().catch(() => []),
  ])
  return <KnowledgeClient initialDocs={docs} initialFaqs={faqs} businesses={businesses} />
}

export default function KnowledgePage() {
  return (
    <Suspense fallback={<div className="p-6 text-slate-400 text-sm">Loading knowledge base…</div>}>
      <KnowledgeContent />
    </Suspense>
  )
}

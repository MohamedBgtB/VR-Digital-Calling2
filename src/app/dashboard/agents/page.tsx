import { Suspense } from 'react'
import { getAgents, getBusinesses } from '@/lib/db'
import { AgentsClient } from '@/components/dashboard/AgentsClient'

async function AgentsContent() {
  const [agents, businesses] = await Promise.all([
    getAgents().catch(() => []),
    getBusinesses().catch(() => []),
  ])
  return <AgentsClient initialAgents={agents} businesses={businesses} />
}

export default function AgentsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-slate-400 text-sm">Loading agents…</div>}>
      <AgentsContent />
    </Suspense>
  )
}

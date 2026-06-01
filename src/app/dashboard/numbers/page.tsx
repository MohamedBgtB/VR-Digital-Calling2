import { Suspense } from 'react'
import { getPhoneNumbers, getBusinesses, getAgents } from '@/lib/db'
import { NumbersClient } from '@/components/dashboard/NumbersClient'

async function NumbersContent() {
  const [numbers, businesses, agents] = await Promise.all([
    getPhoneNumbers().catch(() => []),
    getBusinesses().catch(() => []),
    getAgents().catch(() => []),
  ])
  return <NumbersClient initialNumbers={numbers} businesses={businesses} agents={agents} />
}

export default function NumbersPage() {
  return (
    <Suspense fallback={<div className="p-6 text-slate-400 text-sm">Loading numbers…</div>}>
      <NumbersContent />
    </Suspense>
  )
}

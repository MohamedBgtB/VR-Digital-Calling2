import { Suspense } from 'react'
import { CallLogsClient } from '@/components/dashboard/CallLogsClient'
import { getCallLogs } from '@/lib/db'

async function CallLogsContent() {
  const logs = await getCallLogs(100).catch(() => [])
  return <CallLogsClient initialLogs={logs} />
}

export default function CallLogsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-slate-400 text-sm">Loading call logs…</div>}>
      <CallLogsContent />
    </Suspense>
  )
}

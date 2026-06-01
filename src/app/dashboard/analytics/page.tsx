import { Suspense } from 'react'
import { getAnalytics, getCallLogs } from '@/lib/db'
import { AnalyticsClient } from '@/components/dashboard/AnalyticsClient'

async function AnalyticsContent() {
  const [analytics, logs] = await Promise.all([
    getAnalytics(7).catch(() => []),
    getCallLogs(500).catch(() => []),
  ])
  return <AnalyticsClient analytics={analytics} logs={logs} />
}

export default function AnalyticsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-slate-400 text-sm">Loading analytics…</div>}>
      <AnalyticsContent />
    </Suspense>
  )
}

import { Suspense } from 'react'
import { getSubscription } from '@/lib/db'
import { CreditCard, Zap, Mic } from 'lucide-react'
import { StatCard } from '@/components/ui/StatCard'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Check } from 'lucide-react'

const PLANS: Record<string, { minutes: number; agents: number; price: number }> = {
  starter:      { minutes: 500,       agents: 1, price: 499 },
  professional: { minutes: 2500,      agents: 5, price: 1499 },
  enterprise:   { minutes: 999999,    agents: 99, price: 0 },
}

async function BillingContent() {
  const sub = await getSubscription().catch(() => null)
  const plan = PLANS[sub?.plan ?? 'starter'] ?? PLANS.starter
  const trialEnd = sub?.trial_ends_at ? new Date(sub.trial_ends_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'
  const pct = plan.minutes < 999999 ? Math.min(100, Math.round(((sub?.minutes_used ?? 0) / plan.minutes) * 100)) : 0

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Billing</h1>
        <p className="text-slate-400 text-sm mt-1">Manage your subscription</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Current Plan"  value={sub?.plan ?? 'Starter'} sub={`QAR ${plan.price}/month`} icon={<Zap size={18}/>} color="indigo" />
        <StatCard label="Minutes Used"  value={(sub?.minutes_used ?? 0).toLocaleString('en-US')} sub={`of ${plan.minutes < 999999 ? plan.minutes.toLocaleString('en-US') : '∞'} this month`} icon={<Mic size={18}/>} color="violet" />
        <StatCard label="Status"        value={sub?.status ?? 'trialing'} sub={sub?.status === 'trialing' ? `Trial ends ${trialEnd}` : 'Active'} icon={<CreditCard size={18}/>} color="emerald" />
      </div>

      {/* Usage bar */}
      {plan.minutes < 999999 && (
        <Card>
          <CardContent className="pt-5">
            <div className="flex justify-between text-xs mb-2">
              <span className="text-slate-400">Minutes used this month</span>
              <span className="text-white font-medium">{sub?.minutes_used ?? 0} / {plan.minutes.toLocaleString('en-US')}</span>
            </div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all" style={{ width: `${pct}%` }} />
            </div>
            <div className="text-xs text-slate-600 mt-1">{pct}% used</div>
          </CardContent>
        </Card>
      )}

      <div className="grid md:grid-cols-3 gap-4">
        {Object.entries(PLANS).map(([key, p]) => (
          <div key={key} className={`rounded-2xl border overflow-hidden ${sub?.plan === key ? 'border-indigo-500/50 shadow-xl shadow-indigo-500/20' : 'border-white/10'}`}>
            {sub?.plan === key && <div className="bg-gradient-to-r from-indigo-600 to-violet-600 text-center py-1.5 text-xs font-semibold text-white">CURRENT PLAN</div>}
            <div className="bg-slate-900 p-5">
              <div className="font-bold text-white capitalize mb-2">{key}</div>
              <div className="text-3xl font-bold text-white mb-1">
                {p.price > 0 ? `QAR ${p.price.toLocaleString('en-US')}` : 'Custom'}
                {p.price > 0 && <span className="text-sm text-slate-400 font-normal">/mo</span>}
              </div>
              <ul className="space-y-2 mt-4">
                {[`${p.agents === 99 ? 'Unlimited' : p.agents} AI Agent${p.agents !== 1 ? 's' : ''}`,
                  `${p.minutes < 999999 ? p.minutes.toLocaleString('en-US') : 'Unlimited'} minutes/month`,
                  'Arabic + English', 'Call Recording'].map(f => (
                  <li key={f} className="flex items-center gap-2 text-xs text-slate-300">
                    <Check size={12} className="text-indigo-400 flex-shrink-0" />{f}
                  </li>
                ))}
              </ul>
              {sub?.plan !== key && (
                <button className="mt-4 w-full border border-white/15 text-white text-xs py-2 rounded-xl hover:bg-white/5 transition-all">
                  {key === 'enterprise' ? 'Contact Sales' : 'Upgrade'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function BillingPage() {
  return <Suspense fallback={<div className="p-6 text-slate-400 text-sm">Loading billing…</div>}><BillingContent /></Suspense>
}

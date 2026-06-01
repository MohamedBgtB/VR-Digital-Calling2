'use client'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { pricingPlans } from '@/data/mock'

export function Pricing() {
  return (
    <section className="py-24 px-6" id="pricing">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <div className="text-indigo-400 text-sm font-medium mb-3 uppercase tracking-widest">Pricing</div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Simple, transparent pricing</h2>
          <p className="text-slate-400">All prices in Qatari Riyal (QAR). No hidden fees.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6 items-start">
          {pricingPlans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -4 }}
              className={`rounded-2xl border overflow-hidden transition-all ${
                plan.highlight
                  ? 'border-indigo-500/50 shadow-xl shadow-indigo-500/20'
                  : 'border-white/10'
              }`}
            >
              {plan.highlight && (
                <div className="bg-gradient-to-r from-indigo-600 to-violet-600 text-center py-2 text-xs font-semibold text-white tracking-wide">
                  MOST POPULAR
                </div>
              )}
              <div className={`p-6 ${plan.highlight ? 'bg-gradient-to-br from-indigo-600/30 to-violet-700/20' : 'bg-slate-900/80'}`}>
                <div className="text-lg font-bold text-white mb-4">{plan.name}</div>
                <div className="flex items-end gap-1">
                  {plan.price !== 'Custom' && <span className="text-sm text-slate-400 mb-1">QAR</span>}
                  <span className="text-4xl font-bold text-white">{plan.price}</span>
                  {plan.price !== 'Custom' && <span className="text-slate-400 mb-1">/mo</span>}
                </div>
              </div>
              <div className="bg-slate-900 p-6">
                <ul className="space-y-3 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-3 text-sm text-slate-300">
                      <Check size={14} className="text-indigo-400 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href={plan.name === 'Enterprise' ? '#' : '/auth/register'}
                  className={`block w-full py-3 rounded-xl font-semibold text-sm text-center transition-all ${
                    plan.highlight
                      ? 'bg-indigo-600 hover:bg-indigo-500 text-white'
                      : 'border border-white/15 hover:border-white/30 text-white hover:bg-white/5'
                  }`}
                >
                  {plan.name === 'Enterprise' ? 'Contact Sales' : 'Start Free Trial'}
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

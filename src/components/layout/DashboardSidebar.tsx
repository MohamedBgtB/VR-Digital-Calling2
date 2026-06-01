'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Mic, Home, Bot, List, BarChart2, BookOpen,
  Phone, CreditCard, Settings, X, Menu, Wrench, Radio
} from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { createClient } from '@/lib/supabase-client'

const navItems = [
  { href: '/dashboard',           label: 'Overview',       icon: Home },
  { href: '/dashboard/setup',     label: 'AI Setup',       icon: Wrench,  tag: 'Start here' },
  { href: '/dashboard/demo',      label: 'Demo Lines',     icon: Radio,   tag: 'New' },
  { href: '/dashboard/agents',    label: 'AI Agents',      icon: Bot },
  { href: '/dashboard/call-logs', label: 'Call Logs',      icon: List },
  { href: '/dashboard/analytics', label: 'Analytics',      icon: BarChart2 },
  { href: '/dashboard/knowledge', label: 'Knowledge Base', icon: BookOpen },
  { href: '/dashboard/numbers',   label: 'Phone Numbers',  icon: Phone },
  { href: '/dashboard/billing',   label: 'Billing',        icon: CreditCard },
  { href: '/dashboard/settings',  label: 'Settings',       icon: Settings },
]

function SidebarContent({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname()
  const [bizName, setBizName] = useState('Dashboard')
  const [plan, setPlan]       = useState('Professional Plan')
  const [initials, setInitials] = useState('?')

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return
      const biz = user.user_metadata?.business_name
      const name = user.user_metadata?.full_name ?? user.email ?? ''
      if (biz) setBizName(biz)
      const ini = name.split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2)
      if (ini) setInitials(ini)
    })
  }, [])

  return (
    <div className="flex flex-col h-full p-4">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
            <Mic size={16} />
          </div>
          <span className="font-bold text-white">VR Digital Calling</span>
          <Badge color="indigo">Beta</Badge>
        </div>
        {onClose && (
          <button onClick={onClose} className="p-1 text-slate-500 hover:text-white">
            <X size={16} />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-0.5">
        {navItems.map(({ href, label, icon: Icon, tag }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                active
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                  : tag
                  ? 'text-indigo-300 hover:text-white hover:bg-indigo-500/10 border border-indigo-500/20 mb-1'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon size={16} />
              <span className="flex-1">{label}</span>
              {tag && !active && (
                <span className="text-[10px] bg-indigo-500/20 text-indigo-400 px-1.5 py-0.5 rounded-full">{tag}</span>
              )}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-white/5 pt-4 mt-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-xs font-bold">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-medium text-white truncate">{bizName}</div>
            <div className="text-xs text-slate-500">{plan}</div>
          </div>
        </div>
        <Link href="/" className="text-xs text-slate-500 hover:text-slate-300 transition-colors">
          ← Back to website
        </Link>
      </div>
    </div>
  )
}

export function DashboardSidebar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  return (
    <>
      <aside className="hidden lg:flex flex-col w-60 border-r border-white/5 bg-slate-950/50 backdrop-blur-xl flex-shrink-0 h-screen sticky top-0">
        <SidebarContent />
      </aside>

      <button
        className="lg:hidden fixed bottom-6 left-6 z-50 w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30"
        onClick={() => setMobileOpen(true)}
      >
        <Menu size={20} />
      </button>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="lg:hidden fixed inset-0 bg-black/60 z-40"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -260 }} animate={{ x: 0 }} exit={{ x: -260 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="lg:hidden fixed left-0 top-0 bottom-0 w-64 bg-[#070b14] border-r border-white/5 z-50"
            >
              <SidebarContent onClose={() => setMobileOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}

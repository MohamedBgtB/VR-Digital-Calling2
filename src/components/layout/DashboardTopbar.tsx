'use client'
import { Bell, Search } from 'lucide-react'
import { UserMenu } from './UserMenu'

export function DashboardTopbar() {
  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-slate-950/30 backdrop-blur-xl sticky top-0 z-20">
      <div className="relative hidden sm:block">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          placeholder="Search…"
          className="bg-slate-900/80 border border-white/8 rounded-xl pl-8 pr-4 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 w-56 transition-colors"
        />
      </div>

      <div className="flex items-center gap-3 ml-auto">
        <div className="hidden sm:flex items-center gap-2 text-xs text-emerald-400 border border-emerald-500/20 rounded-full px-3 py-1.5 bg-emerald-500/5">
          <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full pulse-dot" />
          3 Active Calls
        </div>
        <button className="relative p-2 rounded-xl hover:bg-white/5 text-slate-400 hover:text-white transition-colors">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-500 rounded-full" />
        </button>
        <UserMenu />
      </div>
    </header>
  )
}

'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { LogOut, User, ChevronDown } from 'lucide-react'
import { createClient } from '@/lib/supabase-client'

export function UserMenu() {
  const router = useRouter()
  const [open, setOpen]       = useState(false)
  const [userData, setUserData] = useState<{ name: string; email: string; initials: string } | null>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return
      const name     = user.user_metadata?.full_name ?? user.email ?? ''
      const business = user.user_metadata?.business_name ?? ''
      const initials = name.split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2) || '?'
      setUserData({ name: business || name, email: user.email ?? '', initials })
    })
  }, [])

  async function signOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.refresh()
    router.push('/auth/login')
  }

  if (!userData) {
    return (
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-xs font-bold animate-pulse">
        …
      </div>
    )
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 p-1 rounded-xl hover:bg-white/5 transition-colors"
      >
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-xs font-bold">
          {userData.initials}
        </div>
        <div className="hidden md:block text-left">
          <div className="text-xs font-medium text-white leading-none">{userData.name}</div>
          <div className="text-[10px] text-slate-500 leading-none mt-0.5">{userData.email}</div>
        </div>
        <ChevronDown size={13} className="text-slate-500 hidden md:block" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-52 bg-slate-900 border border-white/10 rounded-2xl shadow-2xl z-40 overflow-hidden">
            <div className="px-4 py-3 border-b border-white/5">
              <div className="text-xs font-medium text-white truncate">{userData.name}</div>
              <div className="text-[10px] text-slate-500 truncate">{userData.email}</div>
            </div>
            <div className="p-2">
              <button
                onClick={() => { setOpen(false); router.push('/dashboard/settings') }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-white/5 rounded-xl transition-all text-left"
              >
                <User size={14} /> Account Settings
              </button>
              <button
                onClick={signOut}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl transition-all text-left"
              >
                <LogOut size={14} /> Sign Out
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

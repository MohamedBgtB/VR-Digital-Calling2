'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Mic, Check, Eye, EyeOff } from 'lucide-react'
import { createClient } from '@/lib/supabase-client'

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    firstName:    '',
    lastName:     '',
    businessName: '',
    email:        '',
    password:     '',
    confirmPass:  '',
  })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')

  function set(key: string, val: string) {
    setForm(prev => ({ ...prev, [key]: val }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirmPass) {
      setError('Passwords do not match.')
      return
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }

    setLoading(true)

    const supabase = createClient()

    // 1. Create auth user
    const { data, error: signUpError } = await supabase.auth.signUp({
      email:    form.email,
      password: form.password,
      options: {
        data: {
          // Stored in auth.users metadata
          full_name:     `${form.firstName} ${form.lastName}`.trim(),
          business_name: form.businessName,
        },
        // Redirect URL after email confirmation
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    if (signUpError) {
      setError(signUpError.message)
      setLoading(false)
      return
    }

    // 2. If email confirmation is disabled in Supabase → user is immediately active
    //    If confirmation is required → show a message
    if (data.session) {
      // Logged in immediately (email confirmation disabled)
      router.refresh()
      router.push('/dashboard')
    } else {
      // Email confirmation required
      router.push('/auth/verify-email?email=' + encodeURIComponent(form.email))
    }
  }

  return (
    <div className="min-h-screen bg-[#070b14] flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-gradient-to-br from-indigo-950 to-violet-950 p-12 border-r border-white/5">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
            <Mic size={16} />
          </div>
          <span className="font-bold text-white text-lg">VR Digital Calling</span>
        </Link>
        <div>
          <h2 className="text-5xl font-bold text-white mb-6 leading-tight">
            Start automating<br />your calls today
          </h2>
          <ul className="space-y-4">
            {[
              '14-day free trial, no credit card',
              'Go live in under 24 hours',
              'Dedicated onboarding support',
            ].map(f => (
              <li key={f} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-indigo-500/30 flex items-center justify-center flex-shrink-0">
                  <Check size={11} className="text-indigo-300" />
                </div>
                <span className="text-slate-300 text-sm">{f}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-slate-600">© 2025 VR Digital Calling · Doha, Qatar</p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <Link href="/" className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
              <Mic size={14} />
            </div>
            <span className="font-bold text-white">VR Digital Calling</span>
          </Link>

          <h1 className="text-3xl font-bold text-white mb-2">Create your account</h1>
          <p className="text-slate-400 text-sm mb-8">Start your 14-day free trial</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-400 mb-1.5 block">First Name</label>
                <input
                  value={form.firstName}
                  onChange={e => set('firstName', e.target.value)}
                  placeholder="Mohammed"
                  required
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1.5 block">Last Name</label>
                <input
                  value={form.lastName}
                  onChange={e => set('lastName', e.target.value)}
                  placeholder="Al-Hassan"
                  required
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Business name */}
            <div>
              <label className="text-xs text-slate-400 mb-1.5 block">Business Name</label>
              <input
                value={form.businessName}
                onChange={e => set('businessName', e.target.value)}
                placeholder="Al Mourjan Restaurant"
                required
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Email */}
            <div>
              <label className="text-xs text-slate-400 mb-1.5 block">Work Email</label>
              <input
                type="email"
                value={form.email}
                onChange={e => set('email', e.target.value)}
                placeholder="hello@business.qa"
                required
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Password */}
            <div>
              <label className="text-xs text-slate-400 mb-1.5 block">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => set('password', e.target.value)}
                  placeholder="Min. 8 characters"
                  required
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 pr-11 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Confirm password */}
            <div>
              <label className="text-xs text-slate-400 mb-1.5 block">Confirm Password</label>
              <input
                type="password"
                value={form.confirmPass}
                onChange={e => set('confirmPass', e.target.value)}
                placeholder="Repeat password"
                required
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Password strength indicator */}
            {form.password.length > 0 && (
              <div className="space-y-1">
                <div className="flex gap-1">
                  {[1,2,3,4].map(n => (
                    <div key={n} className={`h-1 flex-1 rounded-full transition-colors ${
                      form.password.length >= n * 3
                        ? form.password.length >= 12 ? 'bg-emerald-500'
                          : form.password.length >= 8 ? 'bg-amber-500'
                          : 'bg-rose-500'
                        : 'bg-white/10'
                    }`} />
                  ))}
                </div>
                <p className="text-xs text-slate-600">
                  {form.password.length < 8 ? 'Too short' : form.password.length < 12 ? 'Good' : 'Strong'}
                </p>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-3">
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {loading && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              {loading ? 'Creating account…' : 'Create Account →'}
            </button>

            <p className="text-xs text-slate-600 text-center">
              By creating an account you agree to our{' '}
              <Link href="#" className="text-slate-400 hover:text-white">Terms</Link>
              {' '}and{' '}
              <Link href="#" className="text-slate-400 hover:text-white">Privacy Policy</Link>
            </p>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{' '}
            <Link href="/auth/login" className="text-indigo-400 hover:text-indigo-300">Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  )
}

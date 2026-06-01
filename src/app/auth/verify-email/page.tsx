'use client'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Suspense } from 'react'
import { Mic, Mail } from 'lucide-react'

function VerifyContent() {
  const params = useSearchParams()
  const email  = params.get('email') ?? 'your email'

  return (
    <div className="text-center max-w-md w-full">
      <div className="flex items-center gap-2 justify-center mb-10">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
          <Mic size={14} />
        </div>
        <span className="font-bold text-white">VR Digital Calling</span>
      </div>

      <div className="w-16 h-16 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center mx-auto mb-6">
        <Mail size={28} className="text-indigo-400" />
      </div>

      <h1 className="text-2xl font-bold text-white mb-3">Check your inbox</h1>
      <p className="text-slate-400 text-sm mb-2">
        We sent a confirmation link to:
      </p>
      <p className="text-white font-semibold mb-6">{email}</p>
      <p className="text-slate-500 text-sm mb-8">
        Click the link in the email to activate your account and go to your dashboard.
        The link expires in 24 hours.
      </p>

      <div className="space-y-3">
        <p className="text-xs text-slate-600">
          Didn't get the email? Check your spam folder.
        </p>
        <Link href="/auth/login" className="block text-sm text-indigo-400 hover:text-indigo-300">
          ← Back to sign in
        </Link>
      </div>
    </div>
  )
}

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen bg-[#070b14] flex items-center justify-center p-8">
      <Suspense fallback={<div className="text-slate-400">Loading…</div>}>
        <VerifyContent />
      </Suspense>
    </div>
  )
}

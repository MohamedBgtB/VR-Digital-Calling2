import { cn } from '@/lib/utils'
import { forwardRef } from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className, ...props }, ref) => (
    <div className="w-full">
      {label && <label className="block text-xs text-slate-400 mb-1.5">{label}</label>}
      <input
        ref={ref}
        className={cn(
          'w-full bg-slate-900/80 border rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-600',
          'focus:outline-none focus:border-indigo-500 transition-colors',
          error ? 'border-rose-500/50' : 'border-white/10',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-rose-400 mt-1">{error}</p>}
    </div>
  )
)
Input.displayName = 'Input'

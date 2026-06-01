import { cn } from '@/lib/utils'

type BadgeColor = 'indigo' | 'violet' | 'emerald' | 'rose' | 'amber' | 'cyan' | 'slate'

const colorMap: Record<BadgeColor, string> = {
  indigo:  'bg-indigo-500/15 text-indigo-300 border-indigo-500/25',
  violet:  'bg-violet-500/15 text-violet-300 border-violet-500/25',
  emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25',
  rose:    'bg-rose-500/15 text-rose-300 border-rose-500/25',
  amber:   'bg-amber-500/15 text-amber-300 border-amber-500/25',
  cyan:    'bg-cyan-500/15 text-cyan-300 border-cyan-500/25',
  slate:   'bg-slate-500/15 text-slate-300 border-slate-500/25',
}

interface BadgeProps {
  children: React.ReactNode
  color?: BadgeColor
  className?: string
}

export function Badge({ children, color = 'indigo', className }: BadgeProps) {
  return (
    <span className={cn(
      'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border',
      colorMap[color], className
    )}>
      {children}
    </span>
  )
}

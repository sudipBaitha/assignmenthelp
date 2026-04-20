'use client'

import type { AssignmentStatus } from '@/lib/types'
import { STATUS_LABELS } from '@/lib/utils'
import { cn } from '@/lib/utils'

const STATUS_CONFIG: Record<AssignmentStatus, { dot: string; bg: string; text: string; border: string }> = {
  not_started: {
    dot: 'bg-[#5c6080]',
    bg: 'bg-[#5c6080]/15',
    text: 'text-[#9ea3b8]',
    border: 'border-[#5c6080]/30',
  },
  pending: {
    dot: 'bg-[#e2924a]',
    bg: 'bg-[#e2924a]/15',
    text: 'text-[#e2924a]',
    border: 'border-[#e2924a]/30',
  },
  in_progress: {
    dot: 'bg-[#4a8fe2]',
    bg: 'bg-[#4a8fe2]/15',
    text: 'text-[#4a8fe2]',
    border: 'border-[#4a8fe2]/30',
  },
  completed: {
    dot: 'bg-[#4caf82]',
    bg: 'bg-[#4caf82]/15',
    text: 'text-[#4caf82]',
    border: 'border-[#4caf82]/30',
  },
}

interface StatusBadgeProps {
  status: AssignmentStatus
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status]
  const label = STATUS_LABELS[status] || status

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border',
        config.bg,
        config.text,
        config.border,
        className
      )}
    >
      <span
        className={cn(
          'h-1.5 w-1.5 rounded-full shrink-0',
          config.dot,
          status === 'in_progress' && 'animate-pulse'
        )}
      />
      {label}
    </span>
  )
}

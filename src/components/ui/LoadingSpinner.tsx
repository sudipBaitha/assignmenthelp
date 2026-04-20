'use client'

import { cn } from '@/lib/utils'

const SIZE_MAP = {
  sm: 'h-4 w-4 border-2',
  md: 'h-8 w-8 border-[3px]',
  lg: 'h-12 w-12 border-4',
}

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  className?: string
  label?: string
}

export function LoadingSpinner({ size = 'md', className, label }: LoadingSpinnerProps) {
  return (
    <div className={cn('inline-flex flex-col items-center justify-center gap-2', className)} role="status">
      <div
        className={cn(
          'animate-spin rounded-full border-t-transparent',
          SIZE_MAP[size]
        )}
        style={{
          borderColor: '#252a45',
          borderTopColor: '#c9a84c',
        }}
      />
      {label && (
        <span className="text-xs" style={{ color: '#5c6080' }}>
          {label}
        </span>
      )}
      <span className="sr-only">Loading...</span>
    </div>
  )
}

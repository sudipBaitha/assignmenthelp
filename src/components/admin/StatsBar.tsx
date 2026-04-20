'use client'

import { useEffect, useRef, useState } from 'react'
import { ClipboardList, Clock, Loader2, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Assignment } from '@/lib/types'

interface StatsBarProps {
  assignments: Assignment[]
}

interface StatCard {
  label: string
  value: number
  icon: React.ReactNode
  color: string
  borderColor: string
  bgColor: string
  textColor: string
}

function useAnimatedCount(target: number, duration: number = 800) {
  const [count, setCount] = useState(0)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    const startTime = performance.now()

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime
      const progress = Math.min(elapsed / duration, 1)

      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      const currentValue = Math.round(target * eased)

      setCount(currentValue)

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate)
      }
    }

    rafRef.current = requestAnimationFrame(animate)

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
      }
    }
  }, [target, duration])

  return count
}

function StatCardItem({ label, value, icon, color, borderColor, bgColor, textColor }: StatCard) {
  const animatedValue = useAnimatedCount(value)

  return (
    <div
      className={cn(
        'flex items-center gap-4 rounded-2xl border p-5 transition-all duration-200',
        'hover:scale-[1.02] cursor-default'
      )}
      style={{
        borderColor,
        background: 'var(--bg-card, #1a1e35)',
        boxShadow: `0 2px 12px ${bgColor}08, 0 0 0 1px ${borderColor}22`,
      }}
    >
      <div
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-transform duration-200"
        style={{
          backgroundColor: bgColor,
        }}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p
          className="text-2xl font-bold tabular-nums"
          style={{ color: textColor }}
        >
          {animatedValue}
        </p>
        <p className="text-sm" style={{ color: 'var(--text-secondary, #9ea3b8)' }}>
          {label}
        </p>
      </div>
    </div>
  )
}

export function StatsBar({ assignments }: StatsBarProps) {
  const total = assignments.length
  const pending = assignments.filter((a) => a.status === 'pending').length
  const inProgress = assignments.filter((a) => a.status === 'in_progress').length
  const completed = assignments.filter((a) => a.status === 'completed').length

  const stats: StatCard[] = [
    {
      label: 'Total Assignments',
      value: total,
      color: 'var(--accent-gold, #c9a84c)',
      borderColor: 'var(--accent-gold, #c9a84c)',
      bgColor: 'rgba(201, 168, 76, 0.12)',
      textColor: 'var(--text-primary, #f0ead6)',
      icon: <ClipboardList className="h-5 w-5" style={{ color: 'var(--accent-gold, #c9a84c)' }} />,
    },
    {
      label: 'Pending Review',
      value: pending,
      color: '#e2924a',
      borderColor: '#e2924a',
      bgColor: 'rgba(226, 146, 74, 0.12)',
      textColor: '#e2924a',
      icon: <Clock className="h-5 w-5" style={{ color: '#e2924a' }} />,
    },
    {
      label: 'In Progress',
      value: inProgress,
      color: '#4a8fe2',
      borderColor: '#4a8fe2',
      bgColor: 'rgba(74, 143, 226, 0.12)',
      textColor: '#4a8fe2',
      icon: <Loader2 className="h-5 w-5" style={{ color: '#4a8fe2' }} />,
    },
    {
      label: 'Completed',
      value: completed,
      color: '#4caf82',
      borderColor: '#4caf82',
      bgColor: 'rgba(76, 175, 130, 0.12)',
      textColor: '#4caf82',
      icon: <CheckCircle2 className="h-5 w-5" style={{ color: '#4caf82' }} />,
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 md:grid-cols-4 lg:gap-4">
      {stats.map((stat) => (
        <StatCardItem key={stat.label} {...stat} />
      ))}
    </div>
  )
}

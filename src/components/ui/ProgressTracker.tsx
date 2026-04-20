'use client'

import { motion } from 'framer-motion'
import type { AssignmentStatus } from '@/lib/types'
import { STATUS_LABELS } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { Check } from 'lucide-react'

interface Step {
  status: AssignmentStatus
  label: string
  index: number
}

const STEPS: Step[] = [
  { status: 'not_started', label: 'Not Started', index: 0 },
  { status: 'pending', label: 'Pending Review', index: 1 },
  { status: 'in_progress', label: 'In Progress', index: 2 },
  { status: 'completed', label: 'Completed', index: 3 },
]

const STATUS_ORDER: Record<AssignmentStatus, number> = {
  not_started: 0,
  pending: 1,
  in_progress: 2,
  completed: 3,
}

const STEP_COLORS: Record<AssignmentStatus, string> = {
  not_started: '#5c6080',
  pending: '#e2924a',
  in_progress: '#4a8fe2',
  completed: '#4caf82',
}

interface ProgressTrackerProps {
  status: AssignmentStatus
  className?: string
}

export function ProgressTracker({ status, className }: ProgressTrackerProps) {
  const currentStepIndex = STATUS_ORDER[status]
  const currentColor = STEP_COLORS[status]

  return (
    <div className={cn('flex items-center gap-0', className)}>
      {STEPS.map((step, idx) => {
        const isCompleted = idx < currentStepIndex
        const isCurrent = idx === currentStepIndex
        const isFuture = idx > currentStepIndex

        const circleColor = isCompleted ? STEP_COLORS.completed : isCurrent ? currentColor : STEP_COLORS.not_started
        const textColor = isCompleted
          ? STEP_COLORS.completed
          : isCurrent
            ? '#f0ead6'
            : '#5c6080'

        return (
          <div key={step.status} className="flex items-center">
            {/* Step circle + label */}
            <div className="flex flex-col items-center gap-1.5">
              {/* Circle */}
              <div className="relative">
                {isCurrent && (
                  <motion.div
                    className="absolute inset-0 rounded-full"
                    style={{ backgroundColor: `${currentColor}33` }}
                    initial={{ scale: 1 }}
                    animate={{
                      scale: [1, 1.5, 1],
                      opacity: [0.5, 0, 0.5],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />
                )}
                <motion.div
                  className="relative flex h-8 w-8 items-center justify-center rounded-full border-2 sm:h-9 sm:w-9"
                  style={{
                    borderColor: circleColor,
                    backgroundColor: isCompleted ? STEP_COLORS.completed : isCurrent ? `${currentColor}20` : 'transparent',
                  }}
                  initial={false}
                  animate={{
                    borderColor: circleColor,
                    backgroundColor: isCompleted ? STEP_COLORS.completed : isCurrent ? `${currentColor}20` : 'transparent',
                  }}
                  transition={{ duration: 0.3 }}
                >
                  {isCompleted ? (
                    <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4" style={{ color: '#ffffff' }} strokeWidth={3} />
                  ) : (
                    <span
                      className="text-xs font-bold sm:text-sm"
                      style={{ color: circleColor }}
                    >
                      {step.index + 1}
                    </span>
                  )}
                </motion.div>
              </div>

              {/* Label */}
              <span
                className={cn(
                  'text-center text-[10px] leading-tight font-medium sm:text-xs',
                  isCurrent && 'font-semibold'
                )}
                style={{ color: textColor }}
              >
                {STATUS_LABELS[step.status]}
              </span>
            </div>

            {/* Connecting line */}
            {idx < STEPS.length - 1 && (
              <div className="relative mx-1 mb-5 h-0.5 w-8 sm:mx-2 sm:mb-6 sm:w-12">
                {/* Background line (muted) */}
                <div
                  className="absolute inset-0 rounded-full"
                  style={{ backgroundColor: '#252a45' }}
                />

                {/* Animated fill line */}
                {idx < currentStepIndex && (
                  <motion.div
                    className="absolute inset-y-0 left-0 rounded-full"
                    style={{ backgroundColor: STEP_COLORS.completed }}
                    initial={{ width: '0%' }}
                    animate={{ width: '100%' }}
                    transition={{
                      duration: 0.5,
                      delay: idx * 0.15,
                      ease: 'easeOut',
                    }}
                  />
                )}
                {idx === currentStepIndex && (
                  <motion.div
                    className="absolute inset-y-0 left-0 rounded-full"
                    style={{ backgroundColor: currentColor }}
                    initial={{ width: '0%' }}
                    animate={{ width: '50%' }}
                    transition={{
                      duration: 0.4,
                      ease: 'easeOut',
                    }}
                  />
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

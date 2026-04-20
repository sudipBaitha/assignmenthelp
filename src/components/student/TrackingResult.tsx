'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
import { Info, Download, FileText, ChevronDown, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatDate } from '@/lib/utils'
import type { Assignment } from '@/lib/types'
import { ProgressTracker } from '@/components/ui/ProgressTracker'
import { StatusBadge } from '@/components/ui/StatusBadge'

interface TrackingResultProps {
  assignment: Assignment
}

export function TrackingResult({ assignment }: TrackingResultProps) {
  const [isDescriptionOpen, setIsDescriptionOpen] = useState(false)
  const confettiFiredRef = useRef(false)

  useEffect(() => {
    if (assignment.status === 'completed' && !confettiFiredRef.current) {
      confettiFiredRef.current = true

      // Burst from center
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#c9a84c', '#e2c97e', '#4caf82', '#f0ead6'],
      })

      // Side bursts
      setTimeout(() => {
        confetti({
          particleCount: 50,
          angle: 60,
          spread: 55,
          origin: { x: 0, y: 0.65 },
          colors: ['#c9a84c', '#e2c97e', '#4caf82'],
        })
        confetti({
          particleCount: 50,
          angle: 120,
          spread: 55,
          origin: { x: 1, y: 0.65 },
          colors: ['#c9a84c', '#e2c97e', '#4caf82'],
        })
      }, 250)
    }
  }, [assignment.status])

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="w-full space-y-6"
    >
      {/* Main Card */}
      <div
        className="rounded-2xl border p-6 sm:p-8"
        style={{
          backgroundColor: '#1a1e35f2',
          borderColor: '#252a45',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
        }}
      >
        {/* Title Row */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <h2
              className="text-2xl font-bold tracking-tight sm:text-3xl"
              style={{ fontFamily: "'DM Serif Display', serif", color: '#f0ead6' }}
            >
              {assignment.title}
            </h2>
            {assignment.subject && (
              <StatusBadge status={assignment.status} className="mt-2" />
            )}
          </div>
          {assignment.status === 'completed' && (
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.3 }}
              className="shrink-0"
            >
              <div
                className="flex h-14 w-14 items-center justify-center rounded-full"
                style={{ backgroundColor: '#4caf8220' }}
              >
                <CheckCircle2 className="h-7 w-7" style={{ color: '#4caf82' }} />
              </div>
            </motion.div>
          )}
        </div>

        {/* Divider */}
        <div className="my-6 h-px" style={{ backgroundColor: '#252a45' }} />

        {/* Details Grid */}
        <div className="grid gap-4 sm:grid-cols-2">
          {/* Submitted Date */}
          <div
            className="rounded-lg p-3"
            style={{ backgroundColor: '#0d0f1a40' }}
          >
            <p className="text-xs font-medium uppercase tracking-wider" style={{ color: '#5c6080' }}>
              Submitted
            </p>
            <p className="mt-1 text-sm font-medium" style={{ color: '#f0ead6' }}>
              {formatDate(assignment.created_at)}
            </p>
          </div>

          {/* Due Date */}
          <div
            className="rounded-lg p-3"
            style={{ backgroundColor: '#0d0f1a40' }}
          >
            <p className="text-xs font-medium uppercase tracking-wider" style={{ color: '#5c6080' }}>
              Due Date
            </p>
            <p className="mt-1 text-sm font-medium" style={{ color: '#f0ead6' }}>
              {assignment.due_date ? formatDate(assignment.due_date) : 'Not specified'}
            </p>
          </div>
        </div>

        {/* Progress Tracker */}
        <div className="mt-6 overflow-x-auto pb-2">
          <ProgressTracker status={assignment.status} className="min-w-[340px] justify-center" />
        </div>

        {/* Admin Notes */}
        {assignment.admin_notes && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.3 }}
            className="mt-6 flex gap-3 rounded-lg p-4"
            style={{
              backgroundColor: '#c9a84c08',
              borderLeft: '3px solid #c9a84c',
            }}
          >
            <Info className="mt-0.5 h-5 w-5 shrink-0" style={{ color: '#c9a84c' }} />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#c9a84c' }}>
                Admin Notes
              </p>
              <p className="mt-1 text-sm leading-relaxed whitespace-pre-wrap" style={{ color: '#9ea3b8' }}>
                {assignment.admin_notes}
              </p>
            </div>
          </motion.div>
        )}

        {/* Completed Download Section */}
        {assignment.status === 'completed' && assignment.completed_file_url && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.4 }}
            className="mt-6"
          >
            <a
              href={assignment.completed_file_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2.5 rounded-lg px-6 py-3.5 text-sm font-semibold transition-all duration-200 hover:brightness-110"
              style={{
                backgroundColor: '#4caf82',
                color: '#0d0f1a',
                boxShadow: '0 4px 14px rgba(76, 175, 130, 0.3)',
              }}
            >
              <Download className="h-4 w-4" />
              Download Completed Assignment
            </a>
            {assignment.completed_file_name && (
              <p className="mt-2 text-center text-xs" style={{ color: '#5c6080' }}>
                {assignment.completed_file_name}
              </p>
            )}
          </motion.div>
        )}
      </div>

      {/* Description Accordion */}
      {assignment.description && (
        <div
          className="rounded-2xl border overflow-hidden"
          style={{
            backgroundColor: '#1a1e35f2',
            borderColor: '#252a45',
          }}
        >
          <button
            type="button"
            onClick={() => setIsDescriptionOpen(!isDescriptionOpen)}
            className="flex w-full items-center justify-between px-6 py-4 text-left transition-colors duration-200 hover:bg-white/[0.02]"
            aria-expanded={isDescriptionOpen}
          >
            <div className="flex items-center gap-2.5">
              <FileText className="h-4 w-4" style={{ color: '#c9a84c' }} />
              <span className="text-sm font-medium" style={{ color: '#f0ead6' }}>
                View Submitted Description
              </span>
            </div>
            <motion.div
              animate={{ rotate: isDescriptionOpen ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown className="h-4 w-4" style={{ color: '#5c6080' }} />
            </motion.div>
          </button>

          <AnimatePresence initial={false}>
            {isDescriptionOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="overflow-hidden"
              >
                <div
                  className="px-6 pb-5 pt-1"
                  style={{ borderTop: '1px solid #252a45' }}
                >
                  <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: '#9ea3b8' }}>
                    {assignment.description}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  )
}

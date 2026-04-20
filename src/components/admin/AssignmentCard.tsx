'use client'

import { Eye, Inbox } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatDate } from '@/lib/utils'
import { StatusBadge } from '@/components/ui/StatusBadge'
import type { Assignment } from '@/lib/types'

interface AssignmentCardProps {
  assignments: Assignment[]
  onView: (id: string) => void
}

export function AssignmentCard({ assignments, onView }: AssignmentCardProps) {
  if (assignments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border p-12" style={{ borderColor: 'var(--border, #252a45)', background: 'var(--bg-card, #1a1e35)' }}>
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full" style={{ backgroundColor: 'rgba(201, 168, 76, 0.1)' }}>
          <Inbox className="h-8 w-8" style={{ color: 'var(--accent-gold, #c9a84c)' }} />
        </div>
        <p className="text-lg font-semibold" style={{ color: 'var(--text-primary, #f0ead6)' }}>
          No assignments found
        </p>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-muted, #5c6080)' }}>
          Try adjusting your filters or check back later.
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {assignments.map((assignment) => (
        <div
          key={assignment.id}
          className={cn(
            'group flex flex-col rounded-2xl border p-5 transition-all duration-300',
            'hover:-translate-y-1 hover:shadow-lg'
          )}
          style={{
            borderColor: 'var(--border, #252a45)',
            background: 'var(--bg-card, #1a1e35)',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = '0 8px 30px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(201, 168, 76, 0.1)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.15)'
          }}
        >
          {/* Header: Student name + Status badge */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p
                className="truncate text-base font-semibold"
                style={{ color: 'var(--text-primary, #f0ead6)' }}
              >
                {assignment.student_name}
              </p>
              <p
                className="mt-0.5 truncate text-xs"
                style={{ color: 'var(--text-muted, #5c6080)' }}
              >
                {assignment.student_email || ''}
              </p>
            </div>
            <StatusBadge status={assignment.status} />
          </div>

          {/* Title */}
          <p
            className="mt-3 line-clamp-2 text-sm leading-relaxed"
            style={{ color: 'var(--text-secondary, #9ea3b8)' }}
          >
            {assignment.title}
          </p>

          {/* Metadata */}
          <div className="mt-4 flex-1 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs" style={{ color: 'var(--text-muted, #5c6080)' }}>
                Subject
              </span>
              <span
                className="rounded-md px-2 py-0.5 text-xs font-medium"
                style={{
                  backgroundColor: 'rgba(201, 168, 76, 0.1)',
                  color: 'var(--accent-gold, #c9a84c)',
                }}
              >
                {assignment.subject || 'N/A'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs" style={{ color: 'var(--text-muted, #5c6080)' }}>
                Submitted
              </span>
              <span className="text-xs" style={{ color: 'var(--text-secondary, #9ea3b8)' }}>
                {formatDate(assignment.created_at)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs" style={{ color: 'var(--text-muted, #5c6080)' }}>
                Due Date
              </span>
              <span className="text-xs" style={{ color: 'var(--text-secondary, #9ea3b8)' }}>
                {formatDate(assignment.due_date)}
              </span>
            </div>
          </div>

          {/* Action button */}
          <div className="mt-5">
            <button
              type="button"
              onClick={() => onView(assignment.id)}
              className={cn(
                'flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5',
                'text-sm font-semibold transition-all duration-200',
                'hover:opacity-90 active:scale-[0.98]'
              )}
              style={{
                backgroundColor: 'var(--accent-gold, #c9a84c)',
                color: '#0d0f1a',
              }}
            >
              <Eye className="h-4 w-4" />
              View Details
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

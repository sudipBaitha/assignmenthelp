'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, Eye, Inbox } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatDate } from '@/lib/utils'
import { StatusBadge } from '@/components/ui/StatusBadge'
import type { Assignment } from '@/lib/types'

const PAGE_SIZE = 10

interface MobileCardListProps {
  assignments: Assignment[]
  onView: (id: string) => void
}

function MobileCardList({ assignments, onView }: MobileCardListProps) {
  return (
    <div className="space-y-3 md:hidden">
      {assignments.map((assignment) => (
        <div
          key={assignment.id}
          className="rounded-xl border p-4 transition-colors duration-150"
          style={{
            borderColor: 'var(--border, #252a45)',
            background: 'var(--bg-card, #1a1e35)',
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold" style={{ color: 'var(--text-primary, #f0ead6)' }}>
                {assignment.title}
              </p>
              <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary, #9ea3b8)' }}>
                {assignment.student_name}
              </p>
            </div>
            <StatusBadge status={assignment.status} />
          </div>
          <div className="mt-3 flex items-center justify-between">
            <div className="space-y-0.5">
              <p className="text-xs" style={{ color: 'var(--text-muted, #5c6080)' }}>
                Subject: <span style={{ color: 'var(--text-secondary, #9ea3b8)' }}>{assignment.subject || 'N/A'}</span>
              </p>
              <p className="text-xs" style={{ color: 'var(--text-muted, #5c6080)' }}>
                Submitted: <span style={{ color: 'var(--text-secondary, #9ea3b8)' }}>{formatDate(assignment.created_at)}</span>
              </p>
              <p className="text-xs" style={{ color: 'var(--text-muted, #5c6080)' }}>
                Due: <span style={{ color: 'var(--text-secondary, #9ea3b8)' }}>{formatDate(assignment.due_date)}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => onView(assignment.id)}
              className={cn(
                'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200',
                'hover:opacity-90 active:scale-95'
              )}
              style={{
                backgroundColor: 'var(--accent-gold, #c9a84c)',
                color: '#0d0f1a',
              }}
            >
              <Eye className="h-3.5 w-3.5" />
              View
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

interface DesktopTableProps {
  assignments: Assignment[]
  onView: (id: string) => void
}

function DesktopTable({ assignments, onView }: DesktopTableProps) {
  return (
    <div className="hidden md:block overflow-hidden rounded-2xl border" style={{ borderColor: 'var(--border, #252a45)' }}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ backgroundColor: 'var(--bg-secondary, #13162a)' }}>
              {['Student Name', 'Title', 'Subject', 'Submitted', 'Due Date', 'Status', 'Actions'].map(
                (header) => (
                  <th
                    key={header}
                    className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--text-muted, #5c6080)' }}
                  >
                    {header}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody>
            {assignments.map((assignment, index) => (
              <tr
                key={assignment.id}
                className={cn(
                  'transition-colors duration-150',
                  'hover:bg-[#1f2440]'
                )}
                style={{
                  backgroundColor: index % 2 === 0 ? 'var(--bg-card, #1a1e35)' : 'rgba(26, 30, 53, 0.6)',
                  borderTopWidth: '1px',
                  borderTopColor: 'var(--border, #252a45)',
                }}
              >
                <td className="whitespace-nowrap px-4 py-3 font-medium" style={{ color: 'var(--text-primary, #f0ead6)' }}>
                  {assignment.student_name}
                </td>
                <td className="max-w-[200px] truncate px-4 py-3" style={{ color: 'var(--text-secondary, #9ea3b8)' }}>
                  {assignment.title}
                </td>
                <td className="whitespace-nowrap px-4 py-3" style={{ color: 'var(--text-secondary, #9ea3b8)' }}>
                  {assignment.subject || 'N/A'}
                </td>
                <td className="whitespace-nowrap px-4 py-3" style={{ color: 'var(--text-secondary, #9ea3b8)' }}>
                  {formatDate(assignment.created_at)}
                </td>
                <td className="whitespace-nowrap px-4 py-3" style={{ color: 'var(--text-secondary, #9ea3b8)' }}>
                  {formatDate(assignment.due_date)}
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <StatusBadge status={assignment.status} />
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <button
                    type="button"
                    onClick={() => onView(assignment.id)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200',
                      'hover:opacity-90 active:scale-95'
                    )}
                    style={{
                      backgroundColor: 'var(--accent-gold, #c9a84c)',
                      color: '#0d0f1a',
                    }}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

interface AssignmentTableProps {
  assignments: Assignment[]
  onView: (id: string) => void
}

export function AssignmentTable({ assignments, onView }: AssignmentTableProps) {
  const [currentPage, setCurrentPage] = useState(1)

  const totalPages = Math.max(1, Math.ceil(assignments.length / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const startIndex = (safePage - 1) * PAGE_SIZE
  const paginatedAssignments = assignments.slice(startIndex, startIndex + PAGE_SIZE)

  // Reset page if assignments shrink below current page
  if (currentPage > totalPages) {
    setCurrentPage(totalPages)
  }

  const handlePrev = () => {
    setCurrentPage((prev) => Math.max(1, prev - 1))
  }

  const handleNext = () => {
    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
  }

  // Empty state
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
    <div className="space-y-4">
      <MobileCardList assignments={paginatedAssignments} onView={onView} />
      <DesktopTable assignments={paginatedAssignments} onView={onView} />

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs" style={{ color: 'var(--text-muted, #5c6080)' }}>
            Showing {startIndex + 1}–{Math.min(startIndex + PAGE_SIZE, assignments.length)} of{' '}
            {assignments.length}
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrev}
              disabled={safePage <= 1}
              className={cn(
                'flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200',
                'disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90'
              )}
              style={{
                backgroundColor: 'var(--bg-secondary, #13162a)',
                color: 'var(--text-primary, #f0ead6)',
                border: '1px solid var(--border, #252a45)',
              }}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            {/* Page numbers */}
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((page) => {
                  // Show first, last, current, and neighbors
                  if (page === 1 || page === totalPages) return true
                  if (Math.abs(page - safePage) <= 1) return true
                  return false
                })
                .reduce<(number | 'ellipsis')[]>((acc, page, idx, arr) => {
                  if (idx > 0) {
                    const prev = arr[idx - 1]
                    if (page - prev > 1) {
                      acc.push('ellipsis')
                    }
                  }
                  acc.push(page)
                  return acc
                }, [])
                .map((item, idx) =>
                  item === 'ellipsis' ? (
                    <span
                      key={`ellipsis-${idx}`}
                      className="px-1 text-xs"
                      style={{ color: 'var(--text-muted, #5c6080)' }}
                    >
                      ...
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setCurrentPage(item)}
                      className={cn(
                        'flex h-8 w-8 items-center justify-center rounded-lg text-xs font-medium transition-all duration-200'
                      )}
                      style={
                        item === safePage
                          ? { backgroundColor: 'var(--accent-gold, #c9a84c)', color: '#0d0f1a' }
                          : {
                              backgroundColor: 'var(--bg-secondary, #13162a)',
                              color: 'var(--text-secondary, #9ea3b8)',
                              border: '1px solid var(--border, #252a45)',
                            }
                      }
                    >
                      {item}
                    </button>
                  )
                )}
            </div>
            <button
              type="button"
              onClick={handleNext}
              disabled={safePage >= totalPages}
              className={cn(
                'flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200',
                'disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90'
              )}
              style={{
                backgroundColor: 'var(--bg-secondary, #13162a)',
                color: 'var(--text-primary, #f0ead6)',
                border: '1px solid var(--border, #252a45)',
              }}
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

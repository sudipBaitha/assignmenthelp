'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { Search, X, SlidersHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils'
import { SUBJECTS, STATUS_LABELS } from '@/lib/utils'

interface FilterValues {
  status: string
  subject: string
  search: string
  sort: string
}

interface FilterBarProps {
  filters: FilterValues
  onFilterChange: (filters: FilterValues) => void
}

const STATUS_OPTIONS = [
  { value: '', label: 'All' },
  { value: 'not_started', label: STATUS_LABELS.not_started },
  { value: 'pending', label: STATUS_LABELS.pending },
  { value: 'in_progress', label: STATUS_LABELS.in_progress },
  { value: 'completed', label: STATUS_LABELS.completed },
]

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'due_soonest', label: 'Due Date Soonest' },
]

export function FilterBar({ filters, onFilterChange }: FilterBarProps) {
  const [localSearch, setLocalSearch] = useState(filters.search)
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Debounced search
  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
    }

    debounceTimerRef.current = setTimeout(() => {
      onFilterChange({ ...filters, search: localSearch })
    }, 300)

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
      }
    }
  }, [localSearch, filters, onFilterChange])

  const handleStatusChange = (status: string) => {
    onFilterChange({ ...filters, status })
  }

  const handleSubjectChange = (subject: string) => {
    onFilterChange({ ...filters, subject })
  }

  const handleSortChange = (sort: string) => {
    onFilterChange({ ...filters, sort })
  }

  const handleClearFilters = () => {
    setLocalSearch('')
    onFilterChange({ status: '', subject: '', search: '', sort: 'newest' })
  }

  const hasActiveFilters =
    filters.status !== '' ||
    filters.subject !== '' ||
    filters.search !== '' ||
    filters.sort !== 'newest'

  return (
    <div className="space-y-4">
      {/* Top row: Search + Sort + Clear */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Search input */}
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--text-muted, #5c6080)' }}
          />
          <input
            type="text"
            placeholder="Search by student name or title..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className={cn(
              'w-full rounded-xl border py-2.5 pl-10 pr-10 text-sm transition-all duration-200',
              'placeholder:text-[#5c6080] outline-none',
              'focus:border-[#c9a84c] focus:ring-1 focus:ring-[#c9a84c]/30'
            )}
            style={{
              backgroundColor: 'var(--bg-secondary, #13162a)',
              borderColor: 'var(--border, #252a45)',
              color: 'var(--text-primary, #f0ead6)',
            }}
          />
          {localSearch && (
            <button
              type="button"
              onClick={() => setLocalSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 transition-colors hover:bg-white/10"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" style={{ color: 'var(--text-muted, #5c6080)' }} />
            </button>
          )}
        </div>

        {/* Sort dropdown */}
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 shrink-0 hidden sm:block" style={{ color: 'var(--text-muted, #5c6080)' }} />
          <select
            value={filters.sort}
            onChange={(e) => handleSortChange(e.target.value)}
            className={cn(
              'rounded-xl border px-3 py-2.5 text-sm transition-all duration-200 outline-none',
              'focus:border-[#c9a84c] focus:ring-1 focus:ring-[#c9a84c]/30'
            )}
            style={{
              backgroundColor: 'var(--bg-secondary, #13162a)',
              borderColor: 'var(--border, #252a45)',
              color: 'var(--text-primary, #f0ead6)',
            }}
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Bottom row: Status tabs + Subject dropdown + Clear */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Status filter tabs */}
        <div
          className="flex flex-wrap items-center gap-1 rounded-xl p-1"
          style={{ backgroundColor: 'var(--bg-secondary, #13162a)' }}
        >
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => handleStatusChange(opt.value)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200',
                filters.status === opt.value
                  ? 'text-[#0d0f1a] shadow-sm'
                  : 'text-[#9ea3b8] hover:text-[#f0ead6] hover:bg-white/5'
              )}
              style={
                filters.status === opt.value
                  ? { backgroundColor: 'var(--accent-gold, #c9a84c)' }
                  : undefined
              }
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Subject dropdown */}
        <select
          value={filters.subject}
          onChange={(e) => handleSubjectChange(e.target.value)}
          className={cn(
            'rounded-xl border px-3 py-1.5 text-xs transition-all duration-200 outline-none',
            'focus:border-[#c9a84c] focus:ring-1 focus:ring-[#c9a84c]/30'
          )}
          style={{
            backgroundColor: 'var(--bg-secondary, #13162a)',
            borderColor: 'var(--border, #252a45)',
            color: 'var(--text-primary, #f0ead6)',
          }}
        >
          <option value="">All Subjects</option>
          {SUBJECTS.map((subject) => (
            <option key={subject} value={subject}>
              {subject}
            </option>
          ))}
        </select>

        {/* Clear filters */}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleClearFilters}
            className="text-xs font-medium transition-colors duration-200 hover:underline"
            style={{ color: 'var(--accent-gold, #c9a84c)' }}
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  )
}

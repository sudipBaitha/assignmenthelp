'use client'

import { useState, useEffect, useCallback } from 'react'
import type { Assignment, AssignmentStatus } from '@/lib/types'

export interface AssignmentFilters {
  status?: AssignmentStatus
  subject?: string
  search?: string
  sort?: 'created_at' | 'due_date' | 'title' | 'status'
  order?: 'asc' | 'desc'
}

interface UseAssignmentsReturn {
  assignments: Assignment[]
  loading: boolean
  error: string | null
  mutate: () => void
}

export function useAssignments(filters?: AssignmentFilters): UseAssignmentsReturn {
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [fetchKey, setFetchKey] = useState<number>(0)

  const mutate = useCallback(() => {
    setFetchKey((prev) => prev + 1)
  }, [])

  useEffect(() => {
    let cancelled = false

    const fetchAssignments = async () => {
      setLoading(true)
      setError(null)

      try {
        const params = new URLSearchParams()

        if (filters?.status) params.append('status', filters.status)
        if (filters?.subject) params.append('subject', filters.subject)
        if (filters?.search) params.append('search', filters.search)
        if (filters?.sort) params.append('sort', filters.sort)
        if (filters?.order) params.append('order', filters.order)

        const query = params.toString()
        const url = `/api/assignments${query ? `?${query}` : ''}`

        const response = await fetch(url)

        if (!response.ok) {
          const errorData = await response.json().catch(() => null)
          throw new Error(errorData?.error || `Failed to fetch assignments (HTTP ${response.status})`)
        }

        const json = await response.json()

        if (!cancelled) {
          const assignments = Array.isArray(json) ? json : (json.data ?? json.assignments ?? [])
          setAssignments(assignments)
        }
      } catch (err) {
        if (!cancelled) {
          const message = err instanceof Error ? err.message : 'An unexpected error occurred'
          setError(message)
          setAssignments([])
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchAssignments()

    return () => {
      cancelled = true
    }
  }, [
    filters?.status,
    filters?.subject,
    filters?.search,
    filters?.sort,
    filters?.order,
    fetchKey,
  ])

  return { assignments, loading, error, mutate }
}

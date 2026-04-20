'use client'

import { useState, useEffect, useCallback } from 'react'
import type { Assignment } from '@/lib/types'

interface UseAssignmentReturn {
  assignment: Assignment | null
  loading: boolean
  error: string | null
  mutate: () => void
}

export function useAssignment(id: string | undefined | null): UseAssignmentReturn {
  const [assignment, setAssignment] = useState<Assignment | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [fetchKey, setFetchKey] = useState(0)

  const mutate = useCallback(() => {
    setFetchKey((prev) => prev + 1)
  }, [])

  useEffect(() => {
    if (!id) {
      setAssignment(null)
      setLoading(false)
      setError(null)
      return
    }

    let cancelled = false

    const fetchAssignment = async () => {
      setLoading(true)
      setError(null)

      try {
        const response = await fetch(`/api/assignments/${encodeURIComponent(id)}`)

        if (!response.ok) {
          const errorData = await response.json().catch(() => null)
          throw new Error(errorData?.error || `Failed to fetch assignment (HTTP ${response.status})`)
        }

        const json = await response.json()

        if (!cancelled) {
          setAssignment(json.data ?? json)
        }
      } catch (err) {
        if (!cancelled) {
          const message = err instanceof Error ? err.message : 'An unexpected error occurred'
          setError(message)
          setAssignment(null)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchAssignment()

    return () => {
      cancelled = true
    }
  }, [id, fetchKey])

  return { assignment, loading, error, mutate }
}

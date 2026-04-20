'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Mail,
  Calendar,
  Clock,
  FileText,
  Download,
  Loader2,
  Save,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils'
import { formatDate } from '@/lib/utils'
import { STATUS_LABELS } from '@/lib/utils'
import type { AssignmentStatus } from '@/lib/types'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { AdminUploadZone } from '@/components/admin/AdminUploadZone'
import { useAssignment } from '@/hooks/useAssignment'

const STATUS_OPTIONS: { value: AssignmentStatus; label: string }[] = [
  { value: 'not_started', label: STATUS_LABELS.not_started },
  { value: 'pending', label: STATUS_LABELS.pending },
  { value: 'in_progress', label: STATUS_LABELS.in_progress },
  { value: 'completed', label: STATUS_LABELS.completed },
]

const glassCardStyle = {
  backgroundColor: '#1a1e35',
  borderColor: '#252a45',
  boxShadow: '0 4px 24px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
}

const inputStyle = {
  backgroundColor: '#0d0f1a',
  borderColor: '#252a45',
  color: '#f0ead6',
}

export default function AdminAssignmentDetailPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string

  const { assignment, loading, mutate } = useAssignment(id)

  // Auth guard
  useEffect(() => {
    if (sessionStorage.getItem('admin_authed') !== 'true') {
      router.replace('/admin')
    }
  }, [router])

  // Status & notes form state
  const [selectedStatus, setSelectedStatus] = useState<AssignmentStatus>('pending')
  const [adminNotes, setAdminNotes] = useState('')
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
  const [isSavingNotes, setIsSavingNotes] = useState(false)

  // Sync form state when assignment loads
  useEffect(() => {
    if (assignment) {
      setSelectedStatus(assignment.status)
      setAdminNotes(assignment.admin_notes || '')
    }
  }, [assignment])

  const handleUpdateStatus = useCallback(async () => {
    if (!assignment || isUpdatingStatus) return
    setIsUpdatingStatus(true)

    try {
      const res = await fetch(`/api/assignments/${assignment.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: selectedStatus }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => null)
        throw new Error(err?.error || 'Failed to update status')
      }

      toast.success('Status updated successfully')
      mutate()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update status')
    } finally {
      setIsUpdatingStatus(false)
    }
  }, [assignment, selectedStatus, isUpdatingStatus, mutate])

  const handleSaveNotes = useCallback(async () => {
    if (!assignment || isSavingNotes) return
    setIsSavingNotes(true)

    try {
      const res = await fetch(`/api/assignments/${assignment.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ admin_notes: adminNotes }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => null)
        throw new Error(err?.error || 'Failed to save notes')
      }

      toast.success('Notes saved successfully')
      mutate()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save notes')
    } finally {
      setIsSavingNotes(false)
    }
  }, [assignment, adminNotes, isSavingNotes, mutate])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0d0f1a' }}>
        <LoadingSpinner size="lg" label="Loading assignment details..." />
      </div>
    )
  }

  if (!assignment) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0d0f1a' }}>
        <div className="text-center space-y-4">
          <p className="text-lg font-semibold" style={{ color: '#f0ead6' }}>
            Assignment not found
          </p>
          <Link
            href="/admin/dashboard"
            className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all hover:bg-white/5"
            style={{ color: '#c9a84c' }}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0d0f1a' }}>
      {/* Top bar */}
      <div
        className="sticky top-0 z-30 border-b px-4 py-3 sm:px-6"
        style={{ backgroundColor: '#0d0f1a', borderColor: '#252a45' }}
      >
        <Link
          href="/admin/dashboard"
          className="inline-flex items-center gap-2 text-sm font-medium transition-colors duration-200 hover:opacity-80"
          style={{ color: '#c9a84c' }}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
      </div>

      {/* Content */}
      <main className="p-4 sm:p-6 lg:p-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="mx-auto max-w-6xl grid grid-cols-1 gap-6 lg:grid-cols-5 lg:gap-8"
        >
          {/* LEFT COLUMN — 60% */}
          <div className="lg:col-span-3 space-y-6">
            {/* Title & Badges */}
            <div>
              <h1
                className="text-2xl sm:text-3xl font-bold tracking-tight"
                style={{ fontFamily: "'DM Serif Display', serif", color: '#f0ead6' }}
              >
                {assignment.title}
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {assignment.subject && (
                  <span
                    className="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium"
                    style={{
                      backgroundColor: 'rgba(201, 168, 76, 0.1)',
                      color: '#c9a84c',
                      border: '1px solid rgba(201, 168, 76, 0.2)',
                    }}
                  >
                    {assignment.subject}
                  </span>
                )}
                <StatusBadge status={assignment.status} />
              </div>
            </div>

            {/* Student Info */}
            <div
              className="rounded-2xl border p-5 sm:p-6 space-y-4"
              style={glassCardStyle}
            >
              <h3 className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#5c6080' }}>
                Student Information
              </h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                    style={{ backgroundColor: 'rgba(201, 168, 76, 0.1)' }}
                  >
                    <span className="text-sm font-bold" style={{ color: '#c9a84c' }}>
                      {assignment.student_name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold" style={{ color: '#f0ead6' }}>
                      {assignment.student_name}
                    </p>
                  </div>
                </div>

                {assignment.student_email && (
                  <div className="flex items-center gap-3 pl-1">
                    <Mail className="h-4 w-4 shrink-0" style={{ color: '#5c6080' }} />
                    <span className="text-sm" style={{ color: '#9ea3b8' }}>
                      {assignment.student_email}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-3 pl-1">
                  <Calendar className="h-4 w-4 shrink-0" style={{ color: '#5c6080' }} />
                  <span className="text-sm" style={{ color: '#9ea3b8' }}>
                    Submitted: {formatDate(assignment.created_at)}
                  </span>
                </div>

                <div className="flex items-center gap-3 pl-1">
                  <Clock className="h-4 w-4 shrink-0" style={{ color: '#5c6080' }} />
                  <span className="text-sm" style={{ color: '#9ea3b8' }}>
                    Due: {formatDate(assignment.due_date)}
                  </span>
                </div>
              </div>
            </div>

            {/* Description */}
            {assignment.description && (
              <div
                className="rounded-2xl border p-5 sm:p-6"
                style={glassCardStyle}
              >
                <h3 className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: '#5c6080' }}>
                  Description
                </h3>
                <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: '#9ea3b8' }}>
                  {assignment.description}
                </p>
              </div>
            )}

            {/* Original File */}
            {assignment.file_url && (
              <div
                className="rounded-2xl border p-5 sm:p-6"
                style={glassCardStyle}
              >
                <h3 className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: '#5c6080' }}>
                  Original File
                </h3>
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                    style={{ backgroundColor: 'rgba(201, 168, 76, 0.1)' }}
                  >
                    <FileText className="h-5 w-5" style={{ color: '#c9a84c' }} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium" style={{ color: '#f0ead6' }}>
                      {assignment.file_name || 'Original file'}
                    </p>
                  </div>
                  <a
                    href={assignment.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all duration-200 hover:bg-white/5 shrink-0"
                    style={{ borderColor: '#252a45', color: '#9ea3b8' }}
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN — 40% */}
          <div className="lg:col-span-2 space-y-6">
            {/* Status Update */}
            <div
              className="rounded-2xl border p-5 sm:p-6 space-y-4"
              style={glassCardStyle}
            >
              <h3 className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#5c6080' }}>
                Update Status
              </h3>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as AssignmentStatus)}
                className="w-full rounded-lg border px-4 py-3 text-sm outline-none transition-all duration-200"
                style={inputStyle}
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleUpdateStatus}
                disabled={isUpdatingStatus || selectedStatus === assignment.status}
                className={cn(
                  'flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition-all duration-200 hover:brightness-110',
                  'disabled:cursor-not-allowed disabled:opacity-50'
                )}
                style={{
                  backgroundColor: '#c9a84c',
                  color: '#0d0f1a',
                }}
              >
                {isUpdatingStatus ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  'Update Status'
                )}
              </button>
            </div>

            {/* Admin Notes */}
            <div
              className="rounded-2xl border p-5 sm:p-6 space-y-4"
              style={glassCardStyle}
            >
              <h3 className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#5c6080' }}>
                Admin Notes
              </h3>
              <p className="text-xs" style={{ color: '#5c6080' }}>
                These notes will be visible to the student on the tracking page.
              </p>
              <textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Add notes for the student..."
                rows={5}
                className="w-full rounded-lg border px-4 py-3 text-sm outline-none transition-all duration-200 resize-none"
                style={inputStyle}
              />
              <button
                type="button"
                onClick={handleSaveNotes}
                disabled={isSavingNotes}
                className={cn(
                  'flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition-all duration-200 hover:brightness-110',
                  'disabled:cursor-not-allowed disabled:opacity-50'
                )}
                style={{
                  backgroundColor: '#c9a84c',
                  color: '#0d0f1a',
                }}
              >
                {isSavingNotes ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Notes
                  </>
                )}
              </button>
            </div>

            {/* Admin Upload Zone */}
            <AdminUploadZone assignment={assignment} onUploadSuccess={mutate} />
          </div>
        </motion.div>
      </main>
    </div>
  )
}

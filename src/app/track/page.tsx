'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { TrackingResult } from '@/components/student/TrackingResult'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import type { Assignment } from '@/lib/types'

export default function TrackPage() {
  const [trackingCode, setTrackingCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [assignment, setAssignment] = useState<Assignment | null>(null)
  const [notFound, setNotFound] = useState(false)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase().slice(0, 8)
    setTrackingCode(value)
    if (notFound) setNotFound(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!trackingCode.trim()) return

    setLoading(true)
    setNotFound(false)
    setAssignment(null)

    try {
      const res = await fetch(`/api/assignments/track/${encodeURIComponent(trackingCode.trim())}`)
      if (!res.ok) {
        setNotFound(true)
        return
      }
      const json = await res.json()
      setAssignment(json.data ?? json)
    } catch {
      setNotFound(true)
    } finally {
      setLoading(false)
    }
  }

  const handleTryAgain = () => {
    setTrackingCode('')
    setNotFound(false)
    setAssignment(null)
  }

  return (
    <div className="grid-bg min-h-screen flex flex-col">
      {/* Navbar */}
      <nav className="w-full px-6 py-5 flex items-center justify-between max-w-6xl mx-auto">
        <Link href="/" className="flex items-center gap-0">
          <span
            style={{ fontFamily: "'DM Serif Display', serif", color: '#f0ead6' }}
            className="text-2xl tracking-tight"
          >
            Assign
          </span>
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ backgroundColor: '#c9a84c', marginTop: '-0.6rem' }}
          />
          <span
            style={{ fontFamily: "'DM Serif Display', serif", color: '#f0ead6' }}
            className="text-2xl tracking-tight"
          >
            Ease
          </span>
        </Link>
        <Link
          href="/"
          className="rounded-lg border px-5 py-2.5 text-sm font-medium transition-all duration-200 hover:bg-white/5"
          style={{ borderColor: '#252a45', color: '#f0ead6' }}
        >
          Submit Assignment
        </Link>
      </nav>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center px-4 pb-20 pt-10">
        <AnimatePresence mode="wait">
          {!assignment && !loading && (
            <motion.div
              key="input"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="w-full max-w-md"
            >
              <div className="glass-card p-6 sm:p-8 space-y-6">
                {/* Heading */}
                <div className="text-center">
                  <h1
                    className="text-2xl sm:text-3xl font-bold tracking-tight"
                    style={{ fontFamily: "'DM Serif Display', serif", color: '#f0ead6' }}
                  >
                    Track Your Assignment
                  </h1>
                  <p className="mt-2 text-sm" style={{ color: '#9ea3b8' }}>
                    Enter the tracking code you received after submitting your assignment.
                  </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  <input
                    type="text"
                    value={trackingCode}
                    onChange={handleInputChange}
                    placeholder="Enter tracking code"
                    maxLength={8}
                    className={cn(
                      'w-full rounded-lg border px-4 py-3.5 text-center text-lg tracking-[0.2em] uppercase outline-none transition-all duration-200',
                      'placeholder:tracking-normal placeholder:uppercase placeholder:text-sm',
                      notFound && '!border-[#e25555]'
                    )}
                    style={{
                      backgroundColor: '#0d0f1a',
                      borderColor: '#252a45',
                      color: '#f0ead6',
                      fontFamily: "'DM Mono', 'Fira Code', 'Courier New', monospace",
                    }}
                  />

                  <button
                    type="submit"
                    disabled={!trackingCode.trim() || loading}
                    className="flex w-full items-center justify-center rounded-lg px-6 py-3.5 text-sm font-semibold transition-all duration-200 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                    style={{
                      backgroundColor: '#c9a84c',
                      color: '#0d0f1a',
                      boxShadow: '0 4px 14px rgba(201, 168, 76, 0.3)',
                    }}
                  >
                    Track
                  </button>
                </form>

                {/* Not Found */}
                <AnimatePresence>
                  {notFound && (
                    <motion.div
                      key="not-found"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.3 }}
                      className="flex flex-col items-center gap-4 pt-2"
                    >
                      <div
                        className="flex items-center gap-3 rounded-lg p-4 w-full"
                        style={{
                          backgroundColor: 'rgba(226, 85, 85, 0.08)',
                          border: '1px solid rgba(226, 85, 85, 0.2)',
                        }}
                        data-track-error
                      >
                        <AlertTriangle className="h-5 w-5 shrink-0" style={{ color: '#e25555' }} />
                        <p className="text-sm" style={{ color: '#e25555' }}>
                          Assignment not found. Please check your tracking code and try again.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleTryAgain}
                        className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-all duration-200 hover:bg-white/5"
                        style={{ borderColor: '#252a45', color: '#9ea3b8' }}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Try again
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {loading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center pt-32"
            >
              <LoadingSpinner size="lg" label="Looking up your assignment..." />
            </motion.div>
          )}

          {assignment && !loading && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="w-full max-w-2xl"
            >
              <div data-tracking-result className="sr-only">
            {assignment.title} — Status: {assignment.status}{assignment.admin_notes ? ` — Notes: ${assignment.admin_notes}` : ''}
          </div>
          <TrackingResult assignment={assignment} />
              <div className="mt-6 text-center">
                <button
                  type="button"
                  onClick={handleTryAgain}
                  className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-all duration-200 hover:bg-white/5"
                  style={{ borderColor: '#252a45', color: '#9ea3b8' }}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Track another assignment
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}

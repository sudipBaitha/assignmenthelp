'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Lock, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function AdminLoginPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isShaking, setIsShaking] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Check if already authed
  useEffect(() => {
    if (sessionStorage.getItem('admin_authed') === 'true') {
      router.replace('/admin/dashboard')
    }
  }, [router])

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()

      if (!password.trim()) {
        setError('Please enter a password')
        setIsShaking(true)
        setTimeout(() => setIsShaking(false), 500)
        return
      }

      setIsSubmitting(true)

      // Simulate a tiny delay for UX
      await new Promise((r) => setTimeout(r, 300))

      if (password === process.env.NEXT_PUBLIC_ADMIN_PASSWORD) {
        sessionStorage.setItem('admin_authed', 'true')
        router.replace('/admin/dashboard')
      } else {
        setError('Incorrect password')
        setIsShaking(true)
        setTimeout(() => setIsShaking(false), 500)
        setIsSubmitting(false)
      }
    },
    [password, router]
  )

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value)
    if (error) setError('')
  }

  return (
    <div className="grid-bg min-h-screen flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className={cn('w-full max-w-sm', isShaking && 'shake')}
      >
        <div className="glass-card p-8 space-y-8">
          {/* Logo */}
          <div className="text-center space-y-2">
            <h1
              className="text-3xl font-bold tracking-tight"
              style={{ fontFamily: "'DM Serif Display', serif", color: '#f0ead6' }}
            >
              AssignEase
            </h1>
            <p className="text-sm" style={{ color: '#9ea3b8' }}>
              Admin Panel
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="admin-password"
                className="block text-sm font-medium"
                style={{ color: '#f0ead6' }}
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 pointer-events-none"
                  style={{ color: '#5c6080' }}
                />
                <input
                  id="admin-password"
                  type="password"
                  value={password}
                  onChange={handlePasswordChange}
                  placeholder="Enter admin password"
                  autoFocus
                  className={cn(
                    'w-full rounded-lg border pl-10 pr-4 py-3 text-sm outline-none transition-all duration-200 placeholder:text-[#5c6080]',
                    error && '!border-[#e25555]'
                  )}
                  style={{
                    backgroundColor: '#0d0f1a',
                    borderColor: '#252a45',
                    color: '#f0ead6',
                  }}
                />
              </div>
              {error && (
                <p className="text-xs" style={{ color: '#e25555' }}>
                  {error}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2.5 rounded-lg px-6 py-3.5 text-sm font-semibold transition-all duration-200 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              style={{
                backgroundColor: '#c9a84c',
                color: '#0d0f1a',
                boxShadow: '0 4px 14px rgba(201, 168, 76, 0.3)',
              }}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                'Enter Dashboard'
              )}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  )
}

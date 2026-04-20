'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { Home, List, LogOut, Menu, X, LayoutList, LayoutGrid } from 'lucide-react'
import { cn } from '@/lib/utils'
import { StatsBar } from '@/components/admin/StatsBar'
import { FilterBar } from '@/components/admin/FilterBar'
import { AssignmentTable } from '@/components/admin/AssignmentTable'
import { AssignmentCard } from '@/components/admin/AssignmentCard'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { useAssignments, type AssignmentFilters } from '@/hooks/useAssignments'

interface FilterValues {
  status: string
  subject: string
  search: string
  sort: string
}

const NAV_LINKS = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: Home },
  { href: '/admin/dashboard', label: 'All Assignments', icon: List },
]

export default function AdminDashboardPage() {
  const router = useRouter()
  const pathname = usePathname()
  const { assignments, loading, mutate } = useAssignments()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Auth guard
  useEffect(() => {
    if (sessionStorage.getItem('admin_authed') !== 'true') {
      router.replace('/admin')
    }
  }, [router])

  // Filters state
  const [filters, setFilters] = useState<FilterValues>({
    status: '',
    subject: '',
    search: '',
    sort: 'newest',
  })

  // View toggle
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table')

  // Derive API filters from UI filters
  const apiFilters: AssignmentFilters = useMemo(() => {
    const f: AssignmentFilters = {}
    if (filters.status) f.status = filters.status as AssignmentFilters['status']
    if (filters.subject) f.subject = filters.subject

    // Client-side search & sort since the API hook fetches all
    if (filters.search) f.search = filters.search

    if (filters.sort === 'oldest') {
      f.sort = 'created_at'
      f.order = 'asc'
    } else if (filters.sort === 'due_soonest') {
      f.sort = 'due_date'
      f.order = 'asc'
    } else {
      f.sort = 'created_at'
      f.order = 'desc'
    }
    return f
  }, [filters])

  // Use the hook with derived filters (but since the hook re-fetches on filter change,
  // we'll use it without filters and do client-side filtering)
  // Actually let's re-read the hook — it already takes filters and will refetch.
  // But the hook has its own filtering built in. Let's pass the filters.
  const { assignments: filteredAssignments, loading: isLoading } = useAssignments(apiFilters)

  const handleView = useCallback(
    (id: string) => {
      router.push(`/admin/assignment/${id}`)
    },
    [router]
  )

  const handleFilterChange = useCallback((newFilters: FilterValues) => {
    setFilters(newFilters)
  }, [])

  const handleLogout = useCallback(() => {
    sessionStorage.removeItem('admin_authed')
    router.replace('/admin')
  }, [router])

  const isActive = (href: string) => pathname === href

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0d0f1a' }}>
      {/* Mobile header bar */}
      <div
        className="sticky top-0 z-40 flex items-center justify-between px-4 py-3 lg:hidden"
        style={{ backgroundColor: '#0d0f1a', borderBottom: '1px solid #252a45' }}
      >
        <button
          type="button"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="rounded-lg p-2 transition-colors hover:bg-white/5"
          aria-label="Toggle menu"
        >
          {sidebarOpen ? (
            <X className="h-5 w-5" style={{ color: '#f0ead6' }} />
          ) : (
            <Menu className="h-5 w-5" style={{ color: '#f0ead6' }} />
          )}
        </button>
        <span
          className="text-lg"
          style={{ fontFamily: "'DM Serif Display', serif", color: '#f0ead6' }}
        >
          AssignEase
        </span>
        <div className="w-9" />
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 z-50 flex h-full w-60 flex-col transition-transform duration-300 lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
        style={{
          background: 'linear-gradient(180deg, #13162a 0%, #0d0f1a 100%)',
          borderRight: '1px solid #252a45',
        }}
      >
        {/* Logo */}
        <div className="px-6 py-6 border-b" style={{ borderColor: '#252a45' }}>
          <Link href="/admin/dashboard" className="block">
            <span
              className="text-xl"
              style={{ fontFamily: "'DM Serif Display', serif", color: '#f0ead6' }}
            >
              AssignEase
            </span>
            <p className="mt-0.5 text-xs" style={{ color: '#5c6080' }}>
              Admin Panel
            </p>
          </Link>
        </div>

        {/* Nav links */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_LINKS.map((link) => {
            const Icon = link.icon
            const active = isActive(link.href)
            return (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                  active
                    ? 'text-[#f0ead6]'
                    : 'text-[#9ea3b8] hover:text-[#f0ead6] hover:bg-white/5'
                )}
                style={
                  active
                    ? { backgroundColor: 'rgba(201, 168, 76, 0.08)', borderLeft: '3px solid #c9a84c' }
                    : { borderLeft: '3px solid transparent' }
                }
              >
                <Icon className="h-4 w-4" style={active ? { color: '#c9a84c' } : {}} />
                {link.label}
              </Link>
            )
          })}
        </nav>

        {/* Logout */}
        <div className="px-3 py-4 border-t" style={{ borderColor: '#252a45' }}>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 text-[#9ea3b8] hover:text-[#e25555] hover:bg-white/5"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:ml-60 min-h-screen">
        <main className="p-4 sm:p-6 space-y-6">
          {/* Page header */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1
                className="text-2xl sm:text-3xl font-bold"
                style={{ fontFamily: "'DM Serif Display', serif", color: '#f0ead6' }}
              >
                Dashboard
              </h1>
              <p className="mt-1 text-sm" style={{ color: '#9ea3b8' }}>
                Manage and review all submitted assignments
              </p>
            </div>

            {/* View toggle */}
            <div
              className="flex items-center rounded-lg p-1"
              style={{ backgroundColor: '#13162a', border: '1px solid #252a45' }}
            >
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={cn(
                  'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all duration-200',
                  viewMode === 'table' ? 'text-[#0d0f1a]' : 'text-[#9ea3b8] hover:text-[#f0ead6]'
                )}
                style={viewMode === 'table' ? { backgroundColor: '#c9a84c' } : undefined}
              >
                <LayoutList className="h-3.5 w-3.5" />
                Table
              </button>
              <button
                type="button"
                onClick={() => setViewMode('card')}
                className={cn(
                  'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all duration-200',
                  viewMode === 'card' ? 'text-[#0d0f1a]' : 'text-[#9ea3b8] hover:text-[#f0ead6]'
                )}
                style={viewMode === 'card' ? { backgroundColor: '#c9a84c' } : undefined}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Cards
              </button>
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <LoadingSpinner size="lg" label="Loading assignments..." />
            </div>
          ) : (
            <>
              {/* Stats */}
              <StatsBar assignments={filteredAssignments} />

              {/* Filters */}
              <FilterBar filters={filters} onFilterChange={handleFilterChange} />

              {/* Assignments */}
              {viewMode === 'table' ? (
                <AssignmentTable assignments={filteredAssignments} onView={handleView} />
              ) : (
                <AssignmentCard assignments={filteredAssignments} onView={handleView} />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  )
}

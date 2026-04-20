'use client'

// NOTE: Since this is a 'use client' page, metadata cannot be exported directly.
// The root layout.tsx handles the default metadata for this route.

import Link from 'next/link'
import { motion } from 'framer-motion'
import { UploadForm } from '@/components/student/UploadForm'

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.15, duration: 0.5, ease: 'easeOut' },
  }),
}

export default function HomePage() {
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
          href="/track"
          className="rounded-lg border px-5 py-2.5 text-sm font-medium transition-all duration-200 hover:bg-white/5"
          style={{ borderColor: '#252a45', color: '#f0ead6' }}
        >
          Track My Assignment
        </Link>
      </nav>

      {/* Hero + Form */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 pb-20 pt-8">
        <div className="w-full max-w-2xl mx-auto flex flex-col items-center gap-10">
          {/* Hero */}
          <div className="text-center space-y-5">
            {/* Pill badge */}
            <motion.div
              custom={0}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
            >
              <span
                className="inline-block rounded-full border px-4 py-1.5 text-xs font-medium tracking-wide"
                style={{ borderColor: '#c9a84c', color: '#c9a84c' }}
              >
                Trusted Academic Support
              </span>
            </motion.div>

            {/* Heading */}
            <motion.h1
              custom={1}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="text-5xl sm:text-[56px] leading-tight"
              style={{ fontFamily: "'DM Serif Display', serif", color: '#f0ead6' }}
            >
              Submit Your Assignment
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              custom={2}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="max-w-lg mx-auto text-base sm:text-lg"
              style={{ color: '#9ea3b8' }}
            >
              Upload your work, get expert help, and track your progress in real
              time.
            </motion.p>
          </div>

          {/* Upload Form */}
          <motion.div
            custom={3}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="w-full"
          >
            <UploadForm />
          </motion.div>
        </div>
      </main>
    </div>
  )
}

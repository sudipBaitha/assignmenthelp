'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageCircle, X, MoreVertical, Sparkles, Trash2 } from 'lucide-react'
import { ChatMessage } from './ChatMessage'
import { ChatInput } from './ChatInput'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

const STORAGE_KEY = 'assignbot_history'
const MAX_MESSAGES = 50

function genId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}

function loadHistory(): Message[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.map((m: Message) => ({
      ...m,
      timestamp: new Date(m.timestamp),
    }))
  } catch {
    return []
  }
}

function saveHistory(messages: Message[]) {
  if (typeof window === 'undefined') return
  try {
    const trimmed = messages.slice(-MAX_MESSAGES)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed))
  } catch {
    localStorage.removeItem(STORAGE_KEY)
  }
}

function getStudentName(): string | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem('student_session')
    if (!raw) return null
    const data = JSON.parse(raw)
    return data.name || data.studentName || data.student_name || null
  } catch {
    return null
  }
}

/** Read current form values from the DOM (submit page) */
function readSubmitFormContext(): Record<string, string> {
  const ctx: Record<string, string> = {}
  try {
    const nameEl = document.getElementById('studentName') as HTMLInputElement | null
    const emailEl = document.getElementById('studentEmail') as HTMLInputElement | null
    const titleEl = document.getElementById('assignmentTitle') as HTMLInputElement | null
    const subjectEl = document.getElementById('subject') as HTMLSelectElement | null
    const descEl = document.getElementById('description') as HTMLTextAreaElement | null
    const dueEl = document.getElementById('dueDate') as HTMLInputElement | null

    if (nameEl?.value?.trim()) ctx['Student Name'] = nameEl.value.trim()
    if (emailEl?.value?.trim()) ctx['Student Email'] = emailEl.value.trim()
    if (titleEl?.value?.trim()) ctx['Assignment Title'] = titleEl.value.trim()
    if (subjectEl?.value) ctx['Subject'] = subjectEl.value
    if (descEl?.value?.trim()) ctx['Description'] = descEl.value.trim()
    if (dueEl?.value) ctx['Due Date'] = dueEl.value
  } catch {
    // silently ignore DOM read errors
  }
  return ctx
}

/** Read tracking info if on the track page */
function readTrackPageContext(): string | null {
  try {
    // Check if tracking result is visible
    const resultEl = document.querySelector('[data-tracking-result]')
    if (resultEl) {
      return resultEl.textContent?.slice(0, 300) || null
    }

    // Check if there's a "not found" state
    const notFoundEl = document.querySelector('[data-track-error]')
    if (notFoundEl) {
      return 'Student tried a tracking code but got "not found" error.'
    }

    // Check if a code has been entered
    const inputEl = document.querySelector('input[placeholder*="tracking code"]') as HTMLInputElement | null
    if (inputEl?.value?.trim()) {
      return `Student entered tracking code: ${inputEl.value.trim()}`
    }
  } catch {
    // silently ignore
  }
  return null
}

export default function ChatWidget() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const [mounted, setMounted] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  // Determine the current page type
  const getPageType = useCallback((): 'submit' | 'track' | 'admin' | 'other' => {
    if (pathname === '/') return 'submit'
    if (pathname?.startsWith('/track')) return 'track'
    if (pathname?.startsWith('/admin')) return 'admin'
    return 'other'
  }, [pathname])

  // Build a context-aware welcome message
  const getWelcomeMessage = useCallback((): Message => {
    const pageType = getPageType()
    const studentName = getStudentName()

    const greetings = studentName
      ? `Hey ${studentName}! 👋`
      : "Hey there! 👋"

    switch (pageType) {
      case 'submit': {
        const formData = readSubmitFormContext()
        const hasPartialData = Object.keys(formData).length > 0
        const filledFields = Object.entries(formData)
          .map(([k, v]) => `  - ${k}: "${v}"`)
          .join('\n')

        const content = hasPartialData
          ? `${greetings} I can see you've started filling out your assignment form:\n\n${filledFields}\n\nNeed help with anything? I can help you craft a better title, pick the right subject, or write clear instructions for the reviewer.`
          : `${greetings} Ready to submit your assignment? I'm here to help — whether it's writing a clear title, choosing the right subject, or figuring out what to put in the description. What do you need help with?`

        return {
          id: 'welcome',
          role: 'assistant',
          content,
          timestamp: new Date(),
        }
      }
      case 'track': {
        return {
          id: 'welcome',
          role: 'assistant',
          content: `${greetings} Tracking your assignment? Paste your 8-character tracking code in the field above, or if you're already seeing a result, I can explain what your status means or give you an idea of next steps.`,
          timestamp: new Date(),
        }
      }
      case 'admin': {
        return {
          id: 'welcome',
          role: 'assistant',
          content: `${greetings} You're on the admin side of AssignEase. Need help managing assignments, understanding statuses, or anything else?`,
          timestamp: new Date(),
        }
      }
      default:
        return {
          id: 'welcome',
          role: 'assistant',
          content: `${greetings} Welcome to AssignEase! I can help you submit assignments, track progress, or answer questions about how things work. What can I help you with?`,
          timestamp: new Date(),
        }
    }
  }, [getPageType])

  // Load history on mount
  useEffect(() => {
    const history = loadHistory()
    setMessages(history.length > 0 ? history : [getWelcomeMessage()])
    setMounted(true)
  }, [getWelcomeMessage])

  // Update welcome message when page changes (if no real messages yet)
  useEffect(() => {
    if (!mounted) return
    const history = loadHistory()
    const hasRealMessages = history.some(
      (m) => m.id !== 'welcome' && m.role !== 'assistant'
    )
    if (!hasRealMessages) {
      setMessages([getWelcomeMessage()])
    }
  }, [pathname, mounted, getWelcomeMessage])

  // Persist messages on change
  useEffect(() => {
    if (!mounted) return
    saveHistory(messages)
  }, [messages, mounted])

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Track unread when closed
  useEffect(() => {
    if (!isOpen && mounted) {
      const assistantMsgs = messages.filter(
        (m) => m.role === 'assistant' && m.id !== 'welcome' && m.id !== 'typing'
      )
      if (assistantMsgs.length > 0) {
        setUnreadCount(assistantMsgs.length)
      }
    }
  }, [messages, isOpen, mounted])

  // Clear unread when opened
  useEffect(() => {
    if (isOpen) setUnreadCount(0)
  }, [isOpen])

  // Close menu on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false)
      }
    }
    if (showMenu) document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [showMenu])

  // Build rich context awareness
  const getContext = useCallback((): {
    studentName?: string
    assignmentContext?: string
  } => {
    const studentName = getStudentName()
    const pageType = getPageType()
    let assignmentContext: string | undefined

    switch (pageType) {
      case 'submit': {
        const formData = readSubmitFormContext()
        const entries = Object.entries(formData)
        if (entries.length > 0) {
          const formatted = entries
            .map(([k, v]) => `- **${k}**: "${v}"`)
            .join('\n')
          assignmentContext = `Page: Submit Assignment (/)\nStudent is currently filling out the submission form with these values:\n${formatted}\n\nHelp them complete the form, improve their title/description, choose the right subject, or answer questions about the submission process.`
        } else {
          assignmentContext = `Page: Submit Assignment (/)\nStudent is on the submission page but hasn't started filling the form yet. Help them understand what to submit, how to write a good title, and what happens after submission.`
        }
        break
      }
      case 'track': {
        const trackInfo = readTrackPageContext()
        if (trackInfo) {
          assignmentContext = `Page: Track Assignment (/track)\n${trackInfo}\n\nHelp with tracking code issues or explain what the current status means.`
        } else {
          assignmentContext = `Page: Track Assignment (/track)\nStudent is on the tracking page. Help them enter their code or explain how tracking works. Remind them the code is 8 characters and was shown after submission.`
        }
        break
      }
      case 'admin':
        assignmentContext = `Page: Admin Panel (/admin)\nStudent somehow reached the admin area. Redirect them to the submit or track page.`
        break
      default:
        assignmentContext = `Page: ${pathname || 'Unknown'}\nGeneral page context.`
    }

    return { studentName: studentName || undefined, assignmentContext }
  }, [pathname, getPageType])

  const handleSend = useCallback(
    async (text: string) => {
      const userMsg: Message = {
        id: genId(),
        role: 'user',
        content: text,
        timestamp: new Date(),
      }

      const typingMsg: Message = {
        id: 'typing',
        role: 'assistant',
        content: '__typing__',
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, userMsg, typingMsg])
      setIsLoading(true)

      try {
        const { studentName, assignmentContext } = getContext()

        // Build messages payload (exclude typing indicator and welcome)
        const payload = messages
          .filter((m) => m.id !== 'typing' && m.id !== 'welcome')
          .concat(userMsg)
          .map((m) => ({ role: m.role, content: m.content }))

        // If no conversation history yet, just send the user message
        const finalPayload = payload.length > 0 ? payload : [userMsg].map(m => ({ role: m.role, content: m.content }))

        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: finalPayload,
            studentName,
            assignmentContext,
          }),
        })

        if (!res.ok) {
          throw new Error('Failed to get response')
        }

        const { reply } = await res.json()

        const assistantMsg: Message = {
          id: genId(),
          role: 'assistant',
          content: reply || "Sorry, I couldn't generate a response.",
          timestamp: new Date(),
        }

        setMessages((prev) => [...prev.filter((m) => m.id !== 'typing'), assistantMsg])
      } catch {
        const errorMsg: Message = {
          id: genId(),
          role: 'assistant',
          content: "Sorry, I couldn't connect right now. Please try again in a moment.",
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev.filter((m) => m.id !== 'typing'), errorMsg])
      } finally {
        setIsLoading(false)
      }
    },
    [messages, getContext]
  )

  const handleClearConversation = useCallback(() => {
    setMessages([getWelcomeMessage()])
    setShowMenu(false)
    setUnreadCount(0)
  }, [getWelcomeMessage])

  return (
    <>
      {/* Typing indicator keyframes */}
      <style>{`
        @keyframes chatBounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-6px); }
        }
      `}</style>

      {/* Floating Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full transition-all duration-200 hover:scale-105 active:scale-95"
        style={{
          backgroundColor: '#c9a84c',
          boxShadow: '0 4px 20px rgba(201, 168, 76, 0.4)',
        }}
        aria-label={isOpen ? 'Close chat' : 'Open chat'}
      >
        {isOpen ? (
          <X className="h-6 w-6" style={{ color: '#0d0f1a' }} />
        ) : (
          <>
            <MessageCircle className="h-6 w-6" style={{ color: '#0d0f1a' }} />
            {/* Pulse ring when closed */}
            <span
              className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-25"
              style={{ backgroundColor: '#c9a84c' }}
            />
            {/* Unread badge */}
            {unreadCount > 0 && (
              <span
                className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold"
                style={{
                  backgroundColor: '#e25555',
                  color: '#fff',
                  boxShadow: '0 0 8px rgba(226, 85, 85, 0.5)',
                }}
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </>
        )}
      </button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed z-50 flex flex-col overflow-hidden border"
            style={{
              bottom: '5.5rem',
              right: '1.5rem',
              width: '380px',
              height: '520px',
              borderRadius: '1rem',
              backgroundColor: 'var(--bg-card, #1a1e35)',
              borderColor: 'var(--border, #252a45)',
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
            }}
            // Mobile: full-width bottom sheet
            css={{
              '@media (maxWidth: 640px)': {
                bottom: 0,
                right: 0,
                left: 0,
                width: '100%',
                height: '85vh',
                borderRadius: '1rem 1rem 0 0',
              },
            }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-4 py-3 shrink-0"
              style={{
                background: 'linear-gradient(135deg, #c9a84c, #e2c97e)',
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-full"
                  style={{ backgroundColor: 'rgba(13, 15, 26, 0.8)' }}
                >
                  <Sparkles className="h-4 w-4" style={{ color: '#c9a84c' }} />
                </div>
                <div>
                  <p
                    className="text-sm font-bold leading-tight"
                    style={{
                      fontFamily: "'DM Serif Display', serif",
                      color: '#0d0f1a',
                    }}
                  >
                    AssignBot
                  </p>
                  <p
                    className="text-[10px] leading-tight"
                    style={{ color: 'rgba(13, 15, 26, 0.6)' }}
                  >
                    {getPageType() === 'submit' && 'Assignment Helper'}
                    {getPageType() === 'track' && 'Tracking Assistant'}
                    {getPageType() === 'admin' && 'Admin Helper'}
                    {getPageType() === 'other' && 'Your Study Buddy'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {/* Menu */}
                <div className="relative" ref={menuRef}>
                  <button
                    type="button"
                    onClick={() => setShowMenu(!showMenu)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors duration-150 hover:bg-white/20"
                    style={{ color: '#0d0f1a' }}
                  >
                    <MoreVertical className="h-4 w-4" />
                  </button>

                  <AnimatePresence>
                    {showMenu && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -4 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -4 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-10 z-10 w-48 rounded-xl border p-1"
                        style={{
                          backgroundColor: 'var(--bg-card, #1a1e35)',
                          borderColor: 'var(--border, #252a45)',
                          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
                        }}
                      >
                        <button
                          type="button"
                          onClick={handleClearConversation}
                          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors duration-150 hover:bg-white/5"
                          style={{ color: 'var(--text-secondary, #9ea3b8)' }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Clear conversation
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Close */}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors duration-150 hover:bg-white/20"
                  style={{ color: '#0d0f1a' }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div
              className="flex-1 overflow-y-auto p-4"
              style={{ backgroundColor: 'var(--bg-primary, #0d0f1a)' }}
            >
              {messages.map((msg) => (
                <ChatMessage
                  key={msg.id}
                  role={msg.role}
                  content={msg.content}
                  timestamp={msg.timestamp}
                />
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Footer */}
            <div
              className="shrink-0 border-t px-4 pb-3 pt-3"
              style={{ borderColor: 'var(--border, #252a45)' }}
            >
              <ChatInput
                onSend={handleSend}
                disabled={isLoading}
                placeholder={
                  getPageType() === 'submit'
                    ? 'Ask about your assignment...'
                    : getPageType() === 'track'
                      ? 'Ask about tracking...'
                      : 'Ask AssignBot anything...'
                }
              />
              <p
                className="mt-1.5 text-center"
                style={{
                  fontSize: '10px',
                  color: 'var(--text-muted, #5c6080)',
                }}
              >
                AssignBot can make mistakes. Verify important info.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

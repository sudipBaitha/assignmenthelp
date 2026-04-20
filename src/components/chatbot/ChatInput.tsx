'use client'

import { useState, useRef, useCallback, KeyboardEvent, ChangeEvent } from 'react'
import { ArrowUp } from 'lucide-react'

interface ChatInputProps {
  onSend: (msg: string) => void
  disabled: boolean
  placeholder?: string
}

const MAX_CHARS = 1000
const WARN_CHARS = 800

export function ChatInput({ onSend, disabled, placeholder }: ChatInputProps) {
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const resetHeight = useCallback(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }, [])

  const adjustHeight = useCallback(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    const maxH = 96 // 4 rows at ~24px each
    el.style.height = `${Math.min(el.scrollHeight, maxH)}px`
  }, [])

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLTextAreaElement>) => {
      const v = e.target.value
      if (v.length > MAX_CHARS) return
      setValue(v)
      adjustHeight()
    },
    [adjustHeight]
  )

  const handleSend = useCallback(() => {
    const trimmed = value.trim()
    if (!trimmed || disabled) return
    onSend(trimmed)
    setValue('')
    resetHeight()
  }, [value, disabled, onSend, resetHeight])

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        handleSend()
      }
    },
    [handleSend]
  )

  const charCount = value.length
  const showWarning = charCount > WARN_CHARS

  return (
    <div className="relative">
      <div
        className="flex items-end gap-2 rounded-xl border p-2"
        style={{
          backgroundColor: 'var(--bg-primary, #0d0f1a)',
          borderColor: 'var(--border, #252a45)',
        }}
      >
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={placeholder || 'Ask AssignBot anything...'}
          rows={1}
          className="flex-1 resize-none bg-transparent text-sm outline-none placeholder:text-[#5c6080] disabled:opacity-50"
          style={{
            color: 'var(--text-primary, #f0ead6)',
            maxHeight: '96px',
          }}
        />
        <button
          type="button"
          onClick={handleSend}
          disabled={disabled || !value.trim()}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-all duration-200 hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30"
          style={{ backgroundColor: '#c9a84c', color: '#0d0f1a' }}
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      </div>
      {showWarning && (
        <span
          className="absolute -top-4 right-2 text-[10px]"
          style={{
            color: charCount >= MAX_CHARS ? '#e25555' : '#e2924a',
          }}
        >
          {charCount}/{MAX_CHARS}
        </span>
      )}
    </div>
  )
}

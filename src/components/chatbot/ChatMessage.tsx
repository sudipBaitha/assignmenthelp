'use client'

import { format } from 'date-fns'

interface ChatMessageProps {
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

/**
 * Simple renderer that converts **bold** markdown-like syntax to <strong> tags.
 * Also handles newlines. No other markdown is processed — keeps it safe for chat.
 */
function renderContent(text: string): React.ReactNode[] {
  const lines = text.split('\n')
  return lines.map((line, i) => {
    // Process **bold** patterns
    const parts = line.split(/(\*\*[^*]+\*\*)/g)
    const rendered = parts.map((part, j) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={`${i}-${j}`} className="font-semibold" style={{ color: '#e2c97e' }}>
            {part.slice(2, -2)}
          </strong>
        )
      }
      return part
    })
    return (
      <span key={i}>
        {i > 0 && <br />}
        {rendered}
      </span>
    )
  })
}

export function ChatMessage({ role, content, timestamp }: ChatMessageProps) {
  const isUser = role === 'user'
  const time = format(timestamp, 'h:mm a')

  // Typing indicator
  if (content === '__typing__') {
    return (
      <div className="flex items-end gap-2 mb-4">
        <div
          className="rounded-2xl rounded-bl-sm px-4 py-3 border"
          style={{
            backgroundColor: 'var(--bg-card, #1a1e35)',
            borderColor: 'var(--border, #252a45)',
          }}
        >
          <div className="flex items-center gap-1.5">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{
                backgroundColor: '#c9a84c',
                animation: 'chatBounce 1.4s ease-in-out infinite',
                animationDelay: '0s',
              }}
            />
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{
                backgroundColor: '#c9a84c',
                animation: 'chatBounce 1.4s ease-in-out infinite',
                animationDelay: '0.15s',
              }}
            />
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{
                backgroundColor: '#c9a84c',
                animation: 'chatBounce 1.4s ease-in-out infinite',
                animationDelay: '0.3s',
              }}
            />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} mb-4`}
    >
      {!isUser && (
        <span
          className="text-[11px] font-medium mb-1.5 ml-1"
          style={{ color: '#c9a84c' }}
        >
          AssignBot
        </span>
      )}
      <div
        className={`max-w-[85%] px-4 py-2.5 ${
          isUser
            ? 'rounded-2xl rounded-br-sm'
            : 'rounded-2xl rounded-bl-sm border'
        }`}
        style={
          isUser
            ? { backgroundColor: '#c9a84c', color: '#0d0f1a' }
            : {
                backgroundColor: 'var(--bg-card, #1a1e35)',
                color: 'var(--text-primary, #f0ead6)',
                borderColor: 'var(--border, #252a45)',
              }
        }
      >
        {isUser ? (
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{content}</p>
        ) : (
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{renderContent(content)}</p>
        )}
      </div>
      <span
        className="text-[10px] mt-1 mx-1"
        style={{ color: 'var(--text-muted, #5c6080)' }}
      >
        {time}
      </span>
    </div>
  )
}

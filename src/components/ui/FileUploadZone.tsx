'use client'

import { useRef, useState, useCallback } from 'react'
import { cn } from '@/lib/utils'
import { formatFileSize } from '@/lib/utils'
import { Upload, X, FileText } from 'lucide-react'

const DEFAULT_ACCEPT = '.pdf,.doc,.docx,.txt,.zip,.jpg,.jpeg,.png'
const MAX_FILE_SIZE = 25 * 1024 * 1024 // 25MB

interface FileUploadZoneProps {
  file: File | null
  onFileChange: (file: File | null) => void
  accept?: string
  accentColor?: string
  className?: string
  disabled?: boolean
}

export function FileUploadZone({
  file,
  onFileChange,
  accept = DEFAULT_ACCEPT,
  accentColor = '#c9a84c',
  className,
  disabled = false,
}: FileUploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragOver, setIsDragOver] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const validateFile = useCallback(
    (candidate: File): string | null => {
      const acceptedExtensions = accept.split(',').map((ext) => ext.trim().toLowerCase())
      const fileName = candidate.name.toLowerCase()
      const hasValidExtension = acceptedExtensions.some((ext) => fileName.endsWith(ext))

      if (!hasValidExtension) {
        return `Invalid file type. Accepted: ${accept}`
      }

      if (candidate.size > MAX_FILE_SIZE) {
        return `File too large. Maximum size is ${formatFileSize(MAX_FILE_SIZE)}.`
      }

      return null
    },
    [accept]
  )

  const handleFile = useCallback(
    (candidate: File) => {
      const validationError = validateFile(candidate)
      if (validationError) {
        setError(validationError)
        return
      }
      setError(null)
      onFileChange(candidate)
    },
    [validateFile, onFileChange]
  )

  const handleDragOver = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      if (!disabled) setIsDragOver(true)
    },
    [disabled]
  )

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragOver(false)

      if (disabled) return

      const droppedFile = e.dataTransfer.files[0]
      if (droppedFile) {
        handleFile(droppedFile)
      }
    },
    [disabled, handleFile]
  )

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFile = e.target.files?.[0]
      if (selectedFile) {
        handleFile(selectedFile)
      }
      // Reset input so the same file can be re-selected
      if (inputRef.current) {
        inputRef.current.value = ''
      }
    },
    [handleFile]
  )

  const handleClick = useCallback(() => {
    if (!disabled) {
      inputRef.current?.click()
    }
  }, [disabled])

  const handleRemove = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      onFileChange(null)
      setError(null)
    },
    [onFileChange]
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
        e.preventDefault()
        inputRef.current?.click()
      }
    },
    [disabled]
  )

  return (
    <div className={cn('w-full', className)}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label="Upload file"
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onKeyDown={handleKeyDown}
        className={cn(
          'relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition-all duration-200 cursor-pointer',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
          disabled && 'opacity-50 cursor-not-allowed',
          isDragOver
            ? 'scale-[1.01]'
            : 'hover:bg-white/[0.02]'
        )}
        style={{
          borderColor: isDragOver ? accentColor : undefined,
          boxShadow: isDragOver ? `0 0 20px ${accentColor}33, 0 0 40px ${accentColor}11` : undefined,
        }}
      >
        {/* Default state with no file */}
        {!file && (
          <>
            <div
              className="mb-3 flex h-12 w-12 items-center justify-center rounded-full transition-colors"
              style={{ backgroundColor: `${accentColor}15` }}
            >
              <Upload className="h-5 w-5" style={{ color: accentColor }} />
            </div>
            <p className="text-sm font-medium" style={{ color: '#f0ead6' }}>
              {isDragOver ? 'Drop your file here' : 'Drag & drop your file here'}
            </p>
            <p className="mt-1 text-xs" style={{ color: '#5c6080' }}>
              or{' '}
              <span className="underline underline-offset-2" style={{ color: accentColor }}>
                browse
              </span>{' '}
              to choose
            </p>
            <p className="mt-2 text-xs" style={{ color: '#5c6080' }}>
              PDF, DOC, DOCX, TXT, ZIP, JPG, PNG (max 25MB)
            </p>
          </>
        )}

        {/* File selected state */}
        {file && (
          <div className="flex w-full items-center gap-3 rounded-lg p-3" style={{ backgroundColor: `${accentColor}08` }}>
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
              style={{ backgroundColor: `${accentColor}15` }}
            >
              <FileText className="h-5 w-5" style={{ color: accentColor }} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium" style={{ color: '#f0ead6' }}>
                {file.name}
              </p>
              <p className="text-xs" style={{ color: '#5c6080' }}>
                {formatFileSize(file.size)}
              </p>
            </div>
            {!disabled && (
              <button
                type="button"
                onClick={handleRemove}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-white/10"
                aria-label="Remove file"
                style={{ color: '#5c6080' }}
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        )}

        {/* Hidden file input */}
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleInputChange}
          className="hidden"
          disabled={disabled}
          aria-hidden="true"
          tabIndex={-1}
        />
      </div>

      {/* Error message */}
      {error && (
        <p className="mt-2 text-xs" style={{ color: '#e25555' }}>
          {error}
        </p>
      )}
    </div>
  )
}

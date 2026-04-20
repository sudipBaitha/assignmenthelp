'use client'

import { useState, useCallback } from 'react'
import { RefreshCw, FileCheck2, CheckCircle2, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { FileUploadZone } from '@/components/ui/FileUploadZone'
import { supabase } from '@/lib/supabase'
import type { Assignment } from '@/lib/types'

interface AdminUploadZoneProps {
  assignment: Assignment
  onUploadSuccess: () => void
}

export function AdminUploadZone({ assignment, onUploadSuccess }: AdminUploadZoneProps) {
  const [file, setFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showReplace, setShowReplace] = useState(false)

  const hasExistingFile = !!assignment.completed_file_url

  const handleUpload = useCallback(async () => {
    if (!file) return

    setIsUploading(true)
    setError(null)

    try {
      const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
      const filePath = `${assignment.id}/${sanitizedFileName}`

      // Upload file to Supabase storage "completed" bucket
      const { error: uploadError } = await supabase.storage
        .from('completed')
        .upload(filePath, file, { upsert: true })

      if (uploadError) {
        setError(uploadError.message || 'Failed to upload file')
        return
      }

      // Get public URL
      const { data: urlData } = supabase.storage.from('completed').getPublicUrl(filePath)
      const publicUrl = urlData?.publicUrl

      if (!publicUrl) {
        setError('Failed to get file URL')
        return
      }

      // PATCH assignment with completed file info and status
      const { error: updateError } = await supabase
        .from('assignments')
        .update({
          completed_file_url: publicUrl,
          completed_file_name: file.name,
          status: 'completed',
        })
        .eq('id', assignment.id)

      if (updateError) {
        setError(updateError.message || 'Failed to update assignment')
        return
      }

      // Reset state
      setFile(null)
      setShowReplace(false)
      onUploadSuccess()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred')
    } finally {
      setIsUploading(false)
    }
  }, [file, assignment.id, onUploadSuccess])

  const handleReplaceClick = useCallback(() => {
    setShowReplace(true)
    setFile(null)
    setError(null)
  }, [])

  const handleCancelReplace = useCallback(() => {
    setShowReplace(false)
    setFile(null)
    setError(null)
  }, [])

  return (
    <div
      className="rounded-2xl border p-5"
      style={{
        borderColor: 'var(--border, #252a45)',
        background: 'var(--bg-card, #1a1e35)',
      }}
    >
      {/* Header */}
      <div className="mb-4 flex items-center gap-3">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-xl"
          style={{ backgroundColor: 'rgba(76, 175, 130, 0.12)' }}
        >
          <FileCheck2 className="h-5 w-5" style={{ color: '#4caf82' }} />
        </div>
        <div>
          <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary, #f0ead6)' }}>
            Upload Completed Assignment
          </h3>
          <p className="text-xs" style={{ color: 'var(--text-muted, #5c6080)' }}>
            {hasExistingFile && !showReplace
              ? 'A completed file is already attached'
              : 'Attach the corrected assignment file'}
          </p>
        </div>
      </div>

      {/* Existing file display */}
      {hasExistingFile && !showReplace ? (
        <div
          className="flex items-center justify-between rounded-xl p-3"
          style={{ backgroundColor: 'rgba(76, 175, 130, 0.06)', border: '1px solid rgba(76, 175, 130, 0.15)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <CheckCircle2 className="h-5 w-5 shrink-0" style={{ color: '#4caf82' }} />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium" style={{ color: '#4caf82' }}>
                {assignment.completed_file_name}
              </p>
              <p className="text-xs" style={{ color: 'var(--text-muted, #5c6080)' }}>
                Uploaded &middot; Status set to Completed
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleReplaceClick}
            className={cn(
              'flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200',
              'hover:opacity-90 active:scale-95'
            )}
            style={{
              backgroundColor: 'rgba(226, 146, 74, 0.15)',
              color: '#e2924a',
              border: '1px solid rgba(226, 146, 74, 0.25)',
            }}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Replace
          </button>
        </div>
      ) : (
        <>
          {/* File upload zone */}
          <FileUploadZone
            file={file}
            onFileChange={(f) => {
              setFile(f)
              setError(null)
            }}
            accentColor="#4caf82"
            disabled={isUploading}
          />

          {/* Error message */}
          {error && (
            <p className="mt-2 text-xs" style={{ color: 'var(--danger, #e25555)' }}>
              {error}
            </p>
          )}

          {/* Action buttons */}
          <div className="mt-4 flex items-center gap-3">
            <button
              type="button"
              onClick={handleUpload}
              disabled={!file || isUploading}
              className={cn(
                'flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-200',
                'disabled:opacity-40 disabled:cursor-not-allowed',
                'hover:opacity-90 active:scale-[0.98]'
              )}
              style={{
                backgroundColor: '#4caf82',
                color: '#0d0f1a',
              }}
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <FileCheck2 className="h-4 w-4" />
                  Upload &amp; Mark Completed
                </>
              )}
            </button>

            {hasExistingFile && showReplace && (
              <button
                type="button"
                onClick={handleCancelReplace}
                className="text-xs font-medium transition-colors duration-200 hover:underline"
                style={{ color: 'var(--text-muted, #5c6080)' }}
              >
                Cancel
              </button>
            )}
          </div>
        </>
      )}
    </div>
  )
}

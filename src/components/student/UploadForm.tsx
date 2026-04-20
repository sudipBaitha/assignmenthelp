'use client'

import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { nanoid } from 'nanoid'
import toast from 'react-hot-toast'
import { Copy, Check, Send, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { SUBJECTS } from '@/lib/utils'
import { FileUploadZone } from '@/components/ui/FileUploadZone'
import { Modal } from '@/components/ui/Modal'
import { supabase } from '@/lib/supabase'

interface FormErrors {
  studentName?: string
  assignmentTitle?: string
  file?: string
}

const shakeAnimation = {
  x: [0, -10, 10, -8, 8, -4, 4, 0],
  transition: { duration: 0.5, ease: 'easeInOut' },
}

export function UploadForm() {
  const [studentName, setStudentName] = useState('')
  const [studentEmail, setStudentEmail] = useState('')
  const [assignmentTitle, setAssignmentTitle] = useState('')
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [shouldShake, setShouldShake] = useState(false)

  // Success modal state
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [trackingCode, setTrackingCode] = useState('')
  const [copied, setCopied] = useState(false)

  const validateForm = useCallback((): boolean => {
    const newErrors: FormErrors = {}

    if (!studentName.trim()) {
      newErrors.studentName = 'Student name is required'
    }
    if (!assignmentTitle.trim()) {
      newErrors.assignmentTitle = 'Assignment title is required'
    }
    if (!file) {
      newErrors.file = 'Please upload a file'
    }

    setErrors(newErrors)

    if (Object.keys(newErrors).length > 0) {
      setShouldShake(true)
      setTimeout(() => setShouldShake(false), 600)
      return false
    }

    return true
  }, [studentName, assignmentTitle, file])

  const resetForm = useCallback(() => {
    setStudentName('')
    setStudentEmail('')
    setAssignmentTitle('')
    setSubject('')
    setDescription('')
    setDueDate('')
    setFile(null)
    setErrors({})
    setCopied(false)
  }, [])

  const handleCopyTrackingCode = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(trackingCode)
      setCopied(true)
      toast.success('Tracking code copied to clipboard!')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Failed to copy. Please copy manually.')
    }
  }, [trackingCode])

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()

      if (!validateForm()) return

      setIsSubmitting(true)

      try {
        // 1. Upload file to Supabase storage
        const fileExt = file!.name.split('.').pop()
        const sanitizedFileName = file!.name.replace(/[^a-zA-Z0-9._-]/g, '_')
        const storagePath = `${nanoid()}/${sanitizedFileName}`

        const { error: uploadError } = await supabase.storage
          .from('assignments')
          .upload(storagePath, file!)

        if (uploadError) {
          console.error('[UploadForm] Storage upload error:', uploadError)
          toast.error(`Upload failed: ${uploadError.message}`)
          return
        }

        // 2. Get public URL
        const { data: urlData } = supabase.storage
          .from('assignments')
          .getPublicUrl(storagePath)

        const publicUrl = urlData.publicUrl

        // 3. Generate tracking code
        const code = nanoid(8).toUpperCase()

        // 4. Insert into assignments table
        console.log('[UploadForm] Inserting assignment with tracking code:', code)

        const { data: insertData, error: insertError } = await supabase.from('assignments').insert({
          student_name: studentName.trim(),
          student_email: studentEmail.trim() || null,
          title: assignmentTitle.trim(),
          subject: subject || null,
          description: description.trim() || null,
          due_date: dueDate || null,
          file_url: publicUrl,
          file_name: file!.name,
          status: 'pending',
          tracking_code: code,
        }).select().single()

        if (insertError) {
          console.error('[UploadForm] Database insert error:', insertError)
          toast.error(`Submission failed: ${insertError.message}`)
          return
        }

        console.log('[UploadForm] Assignment inserted successfully:', insertData)

        // 5. Show success
        resetForm()
        setTrackingCode(code)
        setShowSuccessModal(true)
        toast.success('Assignment submitted successfully!')
      } catch {
        toast.error('An unexpected error occurred. Please try again.')
      } finally {
        setIsSubmitting(false)
      }
    },
    [
      validateForm,
      file,
      studentName,
      studentEmail,
      assignmentTitle,
      subject,
      description,
      dueDate,
      resetForm,
    ]
  )

  const inputClassName =
    'w-full rounded-lg border px-4 py-3 text-sm outline-none transition-all duration-200 placeholder:text-[#5c6080] focus:ring-2 focus:ring-offset-0'
  const inputStyle = {
    backgroundColor: '#0d0f1a',
    borderColor: '#252a45',
    color: '#f0ead6',
  }
  const inputFocusStyle = {
    borderColor: '#c9a84c',
    '--tw-ring-color': '#c9a84c44',
  } as React.CSSProperties

  return (
    <>
      <motion.div
        animate={shouldShake ? shakeAnimation : { x: 0 }}
        className="w-full rounded-2xl border p-6 sm:p-8"
        style={{
          backgroundColor: '#1a1e35f2',
          borderColor: '#252a45',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
        }}
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <h2
              className="text-2xl font-bold tracking-tight sm:text-3xl"
              style={{ fontFamily: "'DM Serif Display', serif", color: '#f0ead6' }}
            >
              Submit Assignment
            </h2>
            <p className="mt-2 text-sm" style={{ color: '#9ea3b8' }}>
              Upload your work and get a tracking code to monitor progress
            </p>
          </div>

          {/* Student Name */}
          <div>
            <label
              htmlFor="studentName"
              className="mb-2 block text-sm font-medium"
              style={{ color: '#f0ead6' }}
            >
              Student Name <span style={{ color: '#e25555' }}>*</span>
            </label>
            <input
              id="studentName"
              type="text"
              value={studentName}
              onChange={(e) => {
                setStudentName(e.target.value)
                if (errors.studentName) setErrors((prev) => ({ ...prev, studentName: undefined }))
              }}
              placeholder="Enter your full name"
              className={cn(inputClassName, errors.studentName && '!border-[#e25555]')}
              style={{
                ...inputStyle,
                ...(errors.studentName ? {} : inputFocusStyle),
              }}
            />
            {errors.studentName && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-1.5 text-xs"
                style={{ color: '#e25555' }}
              >
                {errors.studentName}
              </motion.p>
            )}
          </div>

          {/* Student Email */}
          <div>
            <label
              htmlFor="studentEmail"
              className="mb-2 block text-sm font-medium"
              style={{ color: '#f0ead6' }}
            >
              For notifications (optional)
            </label>
            <input
              id="studentEmail"
              type="email"
              value={studentEmail}
              onChange={(e) => setStudentEmail(e.target.value)}
              placeholder="your.email@example.com"
              className={inputClassName}
              style={inputStyle}
            />
          </div>

          {/* Assignment Title */}
          <div>
            <label
              htmlFor="assignmentTitle"
              className="mb-2 block text-sm font-medium"
              style={{ color: '#f0ead6' }}
            >
              Assignment Title <span style={{ color: '#e25555' }}>*</span>
            </label>
            <input
              id="assignmentTitle"
              type="text"
              value={assignmentTitle}
              onChange={(e) => {
                setAssignmentTitle(e.target.value)
                if (errors.assignmentTitle) setErrors((prev) => ({ ...prev, assignmentTitle: undefined }))
              }}
              placeholder="e.g., Calculus Problem Set 5"
              className={cn(inputClassName, errors.assignmentTitle && '!border-[#e25555]')}
              style={{
                ...inputStyle,
                ...(errors.assignmentTitle ? {} : inputFocusStyle),
              }}
            />
            {errors.assignmentTitle && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-1.5 text-xs"
                style={{ color: '#e25555' }}
              >
                {errors.assignmentTitle}
              </motion.p>
            )}
          </div>

          {/* Subject */}
          <div>
            <label
              htmlFor="subject"
              className="mb-2 block text-sm font-medium"
              style={{ color: '#f0ead6' }}
            >
              Subject (optional)
            </label>
            <div className="relative">
              <select
                id="subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className={cn(
                  inputClassName,
                  'appearance-none cursor-pointer pr-10'
                )}
                style={{
                  ...inputStyle,
                  ...inputFocusStyle,
                }}
              >
                <option value="" disabled>
                  Select a subject
                </option>
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                <svg
                  className="h-4 w-4"
                  style={{ color: '#5c6080' }}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="description"
              className="mb-2 block text-sm font-medium"
              style={{ color: '#f0ead6' }}
            >
              Description / Instructions (optional)
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add any relevant details or instructions..."
              rows={4}
              className={cn(inputClassName, 'resize-none')}
              style={{
                ...inputStyle,
                ...inputFocusStyle,
              }}
            />
          </div>

          {/* Due Date */}
          <div>
            <label
              htmlFor="dueDate"
              className="mb-2 block text-sm font-medium"
              style={{ color: '#f0ead6' }}
            >
              Due Date (optional)
            </label>
            <input
              id="dueDate"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className={inputClassName}
              style={{
                ...inputStyle,
                ...inputFocusStyle,
                colorScheme: 'dark',
              }}
            />
          </div>

          {/* File Upload */}
          <div>
            <label className="mb-2 block text-sm font-medium" style={{ color: '#f0ead6' }}>
              Upload File <span style={{ color: '#e25555' }}>*</span>
            </label>
            <FileUploadZone
              file={file}
              onFileChange={(f) => {
                setFile(f)
                if (errors.file) setErrors((prev) => ({ ...prev, file: undefined }))
              }}
            />
            {errors.file && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-1.5 text-xs"
                style={{ color: '#e25555' }}
              >
                {errors.file}
              </motion.p>
            )}
          </div>

          {/* Submit Button */}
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
                Submitting...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Submit Assignment
              </>
            )}
          </button>
        </form>
      </motion.div>

      {/* Success Modal */}
      <Modal isOpen={showSuccessModal} onClose={() => { setShowSuccessModal(false); setTrackingCode('') }} maxWidth="max-w-md">
        <div className="px-8 pb-8 pt-10 text-center">
          {/* Animated checkmark */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full"
            style={{ backgroundColor: '#4caf8220' }}
          >
            <motion.div
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#4caf82" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <motion.path
                  d="M5 13l4 4L19 7"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                />
              </svg>
            </motion.div>
          </motion.div>

          <h3
            className="text-xl font-bold"
            style={{ fontFamily: "'DM Serif Display', serif", color: '#f0ead6' }}
          >
            Assignment Submitted!
          </h3>
          <p className="mt-2 text-sm" style={{ color: '#9ea3b8' }}>
            Your assignment has been uploaded successfully. Save your tracking code below.
          </p>

          {/* Tracking Code */}
          <div
            className="mt-6 rounded-xl border p-4"
            style={{
              backgroundColor: '#0d0f1a',
              borderColor: '#252a45',
            }}
          >
            <p className="text-xs font-medium uppercase tracking-wider" style={{ color: '#5c6080' }}>
              Your Tracking Code
            </p>
            <p
              className="mt-2 text-3xl font-bold tracking-[0.2em]"
              style={{
                fontFamily: "'DM Serif Display', serif",
                color: '#c9a84c',
                textShadow: '0 0 20px rgba(201, 168, 76, 0.3)',
              }}
            >
              {trackingCode}
            </p>
            <button
              type="button"
              onClick={handleCopyTrackingCode}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all duration-200 hover:bg-white/5"
              style={{
                borderColor: '#252a45',
                color: '#9ea3b8',
              }}
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" style={{ color: '#4caf82' }} />
                  <span style={{ color: '#4caf82' }}>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Code
                </>
              )}
            </button>
          </div>

          {/* Track Link */}
          <a
            href="/track"
            className="mt-6 inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-all duration-200 hover:brightness-110"
            style={{
              backgroundColor: '#c9a84c15',
              color: '#c9a84c',
              border: '1px solid #c9a84c30',
            }}
          >
            Track My Assignment
          </a>
        </div>
      </Modal>
    </>
  )
}

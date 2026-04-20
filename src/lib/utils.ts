import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { format } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | null | undefined): string {
  if (!date) return 'N/A'
  try {
    return format(new Date(date), 'MMMM d, yyyy')
  } catch {
    return 'Invalid date'
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export const SUBJECTS = [
  'Mathematics',
  'Science',
  'English',
  'History',
  'Computer Science',
  'Economics',
  'Other',
] as const

export const STATUS_LABELS: Record<string, string> = {
  not_started: 'Not Started',
  pending: 'Pending Review',
  in_progress: 'In Progress',
  completed: 'Completed',
}

export type AssignmentStatus = 'not_started' | 'pending' | 'in_progress' | 'completed'

export interface Assignment {
  id: string
  student_name: string
  student_email?: string
  title: string
  description?: string
  subject?: string
  due_date?: string
  file_url?: string
  file_name?: string
  status: AssignmentStatus
  admin_notes?: string
  completed_file_url?: string
  completed_file_name?: string
  tracking_code: string
  created_at: string
  updated_at: string
}

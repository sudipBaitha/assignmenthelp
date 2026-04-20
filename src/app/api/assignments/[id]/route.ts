import { NextRequest, NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabase-server'
import { isSupabaseServerConfigured } from '@/lib/supabase-server'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!isSupabaseServerConfigured()) {
      return NextResponse.json({ error: 'Database not configured.' }, { status: 503 })
    }
    const { id } = await params

    if (!id) {
      return NextResponse.json(
        { error: 'Assignment ID is required' },
        { status: 400 }
      )
    }

    const { data, error } = await supabaseServer
      .from('assignments')
      .select('*')
      .eq('id', id)
      .single()

    if (error || !data) {
      console.error('[API /assignments/[id] GET] Supabase error:', error)
      return NextResponse.json(
        { error: 'Assignment not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error('[API /assignments/[id] GET] Error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch assignment' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!isSupabaseServerConfigured()) {
      return NextResponse.json({ error: 'Database not configured.' }, { status: 503 })
    }

    const { id } = await params
    const body = await request.json()

    if (!id) {
      return NextResponse.json(
        { error: 'Assignment ID is required' },
        { status: 400 }
      )
    }

    // Build update payload with only provided fields
    const updateData: Record<string, unknown> = { updated_at: new Date().toISOString() }
    const allowedFields = ['status', 'admin_notes', 'completed_file_url', 'completed_file_name']

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field]
      }
    }

    console.log(`[API /assignments/${id} PATCH] Updating:`, updateData)

    const { data, error } = await supabaseServer
      .from('assignments')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('[API /assignments/[id] PATCH] Supabase error:', error)
      return NextResponse.json(
        { error: 'Failed to update assignment' },
        { status: 500 }
      )
    }

    console.log('[API /assignments/[id] PATCH] Updated successfully:', data)
    return NextResponse.json({ data })
  } catch (error) {
    console.error('[API /assignments/[id] PATCH] Error:', error)
    return NextResponse.json(
      { error: 'Failed to update assignment' },
      { status: 500 }
    )
  }
}

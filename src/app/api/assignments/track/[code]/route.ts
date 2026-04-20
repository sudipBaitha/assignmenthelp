import { NextRequest, NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabase-server'
import { isSupabaseServerConfigured } from '@/lib/supabase-server'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    if (!isSupabaseServerConfigured()) {
      return NextResponse.json({ error: 'Database not configured.' }, { status: 503 })
    }
    const { code } = await params

    if (!code) {
      return NextResponse.json(
        { error: 'Tracking code is required' },
        { status: 400 }
      )
    }

    console.log('[API /track] Looking up tracking code:', code.toUpperCase())

    const { data, error } = await supabaseServer
      .from('assignments')
      .select('*')
      .ilike('tracking_code', code)
      .single()

    if (error || !data) {
      console.log('[API /track] No assignment found for code:', code.toUpperCase())
      return NextResponse.json(
        { error: 'Assignment not found' },
        { status: 404 }
      )
    }

    console.log('[API /track] Found assignment:', data.tracking_code, '- status:', data.status)
    return NextResponse.json({ data })
  } catch (error) {
    console.error('[API /track] Error:', error)
    return NextResponse.json(
      { error: 'Failed to track assignment' },
      { status: 500 }
    )
  }
}

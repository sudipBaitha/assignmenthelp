import { NextRequest, NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabase-server'
import { isSupabaseServerConfigured } from '@/lib/supabase-server'

function notConfigured() {
  return NextResponse.json(
    { error: 'Database not configured. Please set environment variables.' },
    { status: 503 }
  )
}

export async function GET(request: NextRequest) {
  try {
    if (!isSupabaseServerConfigured()) return notConfigured()
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const subject = searchParams.get('subject')
    const search = searchParams.get('search')
    const sort = searchParams.get('sort') || 'newest'

    let query = supabaseServer.from('assignments').select('*')

    if (status && status !== 'all') {
      query = query.eq('status', status)
    }

    if (subject && subject !== 'all') {
      query = query.eq('subject', subject)
    }

    if (search) {
      query = query.or(`student_name.ilike.%${search}%,title.ilike.%${search}%`)
    }

    if (sort === 'oldest') {
      query = query.order('created_at', { ascending: true })
    } else if (sort === 'due_date') {
      query = query.order('due_date', { ascending: true, nullsFirst: false })
    } else {
      query = query.order('created_at', { ascending: false })
    }

    const { data, error } = await query

    if (error) {
      console.error('[API /assignments GET] Supabase error:', error)
      return NextResponse.json(
        { error: 'Failed to fetch assignments' },
        { status: 500 }
      )
    }

    return NextResponse.json({ data: data || [] })
  } catch (error) {
    console.error('[API /assignments GET] Error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch assignments' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!isSupabaseServerConfigured()) return notConfigured()
    const body = await request.json()

    const { data, error } = await supabaseServer
      .from('assignments')
      .insert(body)
      .select()
      .single()

    if (error) {
      console.error('[API /assignments POST] Supabase error:', error)
      return NextResponse.json(
        { error: 'Failed to create assignment' },
        { status: 500 }
      )
    }

    return NextResponse.json({ data }, { status: 201 })
  } catch (error) {
    console.error('[API /assignments POST] Error:', error)
    return NextResponse.json(
      { error: 'Failed to create assignment' },
      { status: 500 }
    )
  }
}

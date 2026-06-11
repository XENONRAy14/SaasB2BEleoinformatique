import { NextRequest, NextResponse } from 'next/server'
import { createSupportSession } from '@/lib/services/sessions.service'
import { supabase } from '@/lib/supabase/client'

export async function POST(req: NextRequest) {
  try {
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()

    const { data: userData } = await supabase
      .from('users')
      .select('company_id')
      .eq('id', user.id)
      .single()

    if (!userData) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const session = await createSupportSession({
      companyId: userData.company_id,
      workstationName: body.workstationName,
      action1SessionId: body.action1SessionId,
      actualDurationMinutes: body.actualDurationMinutes,
      description: body.description,
      technicianName: body.technicianName,
      sessionType: body.sessionType || 'remote',
      startedAt: new Date(body.startedAt),
      endedAt: body.endedAt ? new Date(body.endedAt) : undefined
    })

    if (!session) {
      return NextResponse.json(
        { error: 'Failed to create session' },
        { status: 500 }
      )
    }

    return NextResponse.json({ session })
  } catch (error) {
    console.error('Error creating session:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

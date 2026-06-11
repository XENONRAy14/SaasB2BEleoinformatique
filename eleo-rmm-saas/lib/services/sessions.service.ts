import { supabaseAdmin } from '@/lib/supabase/server'
import { calculateBilledDuration, getCurrentPeriod } from '@/lib/constants'
import { SupportSessionInput } from '@/lib/types'
import { Database } from '@/lib/types/database.types'
import { updateMonthlyCreditsUsage } from './credits.service'

type SupportSession = Database['public']['Tables']['support_sessions']['Row']
type SupportSessionInsert = Database['public']['Tables']['support_sessions']['Insert']

export async function createSupportSession(
  input: SupportSessionInput
): Promise<SupportSession | null> {
  const billedDuration = calculateBilledDuration(input.actualDurationMinutes)
  const billingPeriod = getCurrentPeriod()

  const sessionData: SupportSessionInsert = {
    company_id: input.companyId,
    workstation_name: input.workstationName || null,
    action1_session_id: input.action1SessionId || null,
    actual_duration_minutes: input.actualDurationMinutes,
    billed_duration_minutes: billedDuration,
    description: input.description || null,
    technician_name: input.technicianName || null,
    session_type: input.sessionType || 'remote',
    billing_period: billingPeriod,
    started_at: input.startedAt.toISOString(),
    ended_at: input.endedAt?.toISOString() || null,
    is_billed: false
  }

  const { data, error } = await supabaseAdmin
    .from('support_sessions')
    .insert(sessionData)
    .select()
    .single()

  if (error) {
    console.error('Error creating support session:', error)
    return null
  }

  await updateMonthlyCreditsUsage(input.companyId, billingPeriod)

  return data
}

export async function getSupportSession(sessionId: string): Promise<SupportSession | null> {
  const { data, error } = await supabaseAdmin
    .from('support_sessions')
    .select('*')
    .eq('id', sessionId)
    .single()

  if (error) {
    console.error('Error fetching support session:', error)
    return null
  }

  return data
}

export async function getCompanySessions(
  companyId: string,
  period?: string,
  limit: number = 50
): Promise<SupportSession[]> {
  let query = supabaseAdmin
    .from('support_sessions')
    .select('*')
    .eq('company_id', companyId)
    .order('started_at', { ascending: false })
    .limit(limit)

  if (period) {
    query = query.eq('billing_period', period)
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching company sessions:', error)
    return []
  }

  return data
}

export async function updateSupportSession(
  sessionId: string,
  updates: {
    actualDurationMinutes?: number
    description?: string
    technicianName?: string
    endedAt?: Date
  }
): Promise<SupportSession | null> {
  const updateData: any = {}

  if (updates.actualDurationMinutes !== undefined) {
    updateData.actual_duration_minutes = updates.actualDurationMinutes
    updateData.billed_duration_minutes = calculateBilledDuration(updates.actualDurationMinutes)
  }

  if (updates.description !== undefined) {
    updateData.description = updates.description
  }

  if (updates.technicianName !== undefined) {
    updateData.technician_name = updates.technicianName
  }

  if (updates.endedAt !== undefined) {
    updateData.ended_at = updates.endedAt.toISOString()
  }

  const { data, error } = await supabaseAdmin
    .from('support_sessions')
    .update(updateData)
    .eq('id', sessionId)
    .select()
    .single()

  if (error) {
    console.error('Error updating support session:', error)
    return null
  }

  const { data: session } = await supabaseAdmin
    .from('support_sessions')
    .select('company_id, billing_period')
    .eq('id', sessionId)
    .single()

  if (session) {
    await updateMonthlyCreditsUsage(session.company_id, session.billing_period)
  }

  return data
}

export async function deleteSupportSession(sessionId: string): Promise<boolean> {
  const { data: session } = await supabaseAdmin
    .from('support_sessions')
    .select('company_id, billing_period')
    .eq('id', sessionId)
    .single()

  const { error } = await supabaseAdmin
    .from('support_sessions')
    .delete()
    .eq('id', sessionId)

  if (error) {
    console.error('Error deleting support session:', error)
    return false
  }

  if (session) {
    await updateMonthlyCreditsUsage(session.company_id, session.billing_period)
  }

  return true
}

export async function getSessionsByPeriod(
  companyId: string,
  startDate: Date,
  endDate: Date
): Promise<SupportSession[]> {
  const { data, error } = await supabaseAdmin
    .from('support_sessions')
    .select('*')
    .eq('company_id', companyId)
    .gte('started_at', startDate.toISOString())
    .lte('started_at', endDate.toISOString())
    .order('started_at', { ascending: false })

  if (error) {
    console.error('Error fetching sessions by period:', error)
    return []
  }

  return data
}

export async function markSessionAsBilled(sessionId: string): Promise<boolean> {
  const { error } = await supabaseAdmin
    .from('support_sessions')
    .update({ is_billed: true })
    .eq('id', sessionId)

  if (error) {
    console.error('Error marking session as billed:', error)
    return false
  }

  return true
}

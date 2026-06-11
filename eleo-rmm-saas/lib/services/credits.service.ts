import { supabaseAdmin } from '@/lib/supabase/server'
import { getCurrentPeriod } from '@/lib/constants'
import { Database } from '@/lib/types/database.types'

type MonthlyCredit = Database['public']['Tables']['monthly_credits']['Row']
type MonthlyCreditInsert = Database['public']['Tables']['monthly_credits']['Insert']

export async function getMonthlyCredits(
  companyId: string,
  period?: string
): Promise<MonthlyCredit | null> {
  const targetPeriod = period || getCurrentPeriod()

  const { data, error } = await supabaseAdmin
    .from('monthly_credits')
    .select('*')
    .eq('company_id', companyId)
    .eq('period', targetPeriod)
    .single()

  if (error) {
    console.error('Error fetching monthly credits:', error)
    return null
  }

  return data
}

export async function initializeMonthlyCredits(
  companyId: string,
  period: string,
  workstationsCount: number
): Promise<MonthlyCredit | null> {
  const totalMinutesAllocated = workstationsCount * 60

  const creditData: MonthlyCreditInsert = {
    company_id: companyId,
    period,
    total_minutes_allocated: totalMinutesAllocated,
    total_minutes_used: 0,
    total_minutes_remaining: totalMinutesAllocated,
    overage_minutes: 0,
    overage_amount_cents: 0,
    is_closed: false
  }

  const { data, error } = await supabaseAdmin
    .from('monthly_credits')
    .upsert(creditData, {
      onConflict: 'company_id,period'
    })
    .select()
    .single()

  if (error) {
    console.error('Error initializing monthly credits:', error)
    return null
  }

  return data
}

export async function updateMonthlyCreditsUsage(
  companyId: string,
  period: string
): Promise<boolean> {
  const { data: sessions, error: sessionsError } = await supabaseAdmin
    .from('support_sessions')
    .select('billed_duration_minutes')
    .eq('company_id', companyId)
    .eq('billing_period', period)

  if (sessionsError) {
    console.error('Error fetching sessions:', sessionsError)
    return false
  }

  const totalMinutesUsed = sessions.reduce(
    (sum, session) => sum + session.billed_duration_minutes,
    0
  )

  const { data: credits, error: creditsError } = await supabaseAdmin
    .from('monthly_credits')
    .select('total_minutes_allocated')
    .eq('company_id', companyId)
    .eq('period', period)
    .single()

  if (creditsError) {
    console.error('Error fetching credits:', creditsError)
    return false
  }

  const totalMinutesAllocated = credits.total_minutes_allocated
  const totalMinutesRemaining = Math.max(0, totalMinutesAllocated - totalMinutesUsed)
  const overageMinutes = Math.max(0, totalMinutesUsed - totalMinutesAllocated)
  const overageAmountCents = Math.round((overageMinutes / 60) * 6500)

  const { error: updateError } = await supabaseAdmin
    .from('monthly_credits')
    .update({
      total_minutes_used: totalMinutesUsed,
      total_minutes_remaining: totalMinutesRemaining,
      overage_minutes: overageMinutes,
      overage_amount_cents: overageAmountCents
    })
    .eq('company_id', companyId)
    .eq('period', period)

  if (updateError) {
    console.error('Error updating monthly credits:', updateError)
    return false
  }

  return true
}

export async function closeMonthlyPeriod(period: string): Promise<boolean> {
  const { error } = await supabaseAdmin
    .from('monthly_credits')
    .update({
      is_closed: true,
      closed_at: new Date().toISOString()
    })
    .eq('period', period)
    .eq('is_closed', false)

  if (error) {
    console.error('Error closing monthly period:', error)
    return false
  }

  return true
}

export async function resetMonthlyCredits(): Promise<boolean> {
  const now = new Date()
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const lastMonthPeriod = `${lastMonth.getFullYear()}-${String(lastMonth.getMonth() + 1).padStart(2, '0')}`
  const currentPeriod = getCurrentPeriod()

  await closeMonthlyPeriod(lastMonthPeriod)

  const { data: activeSubscriptions, error: subsError } = await supabaseAdmin
    .from('subscriptions')
    .select('company_id, workstations_count')
    .eq('status', 'active')

  if (subsError) {
    console.error('Error fetching active subscriptions:', subsError)
    return false
  }

  for (const subscription of activeSubscriptions) {
    await initializeMonthlyCredits(
      subscription.company_id,
      currentPeriod,
      subscription.workstations_count
    )
  }

  return true
}

export async function getCompanyCreditsHistory(
  companyId: string,
  limit: number = 12
): Promise<MonthlyCredit[]> {
  const { data, error } = await supabaseAdmin
    .from('monthly_credits')
    .select('*')
    .eq('company_id', companyId)
    .order('period', { ascending: false })
    .limit(limit)

  if (error) {
    console.error('Error fetching credits history:', error)
    return []
  }

  return data
}

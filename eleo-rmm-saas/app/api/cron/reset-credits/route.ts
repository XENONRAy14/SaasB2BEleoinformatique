import { NextRequest, NextResponse } from 'next/server'
import { resetMonthlyCredits } from '@/lib/services/credits.service'

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get('authorization')
  
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const success = await resetMonthlyCredits()

    if (success) {
      return NextResponse.json({ 
        success: true, 
        message: 'Monthly credits reset successfully' 
      })
    } else {
      return NextResponse.json({ 
        success: false, 
        message: 'Failed to reset monthly credits' 
      }, { status: 500 })
    }
  } catch (error) {
    console.error('Error in reset-credits cron:', error)
    return NextResponse.json({ 
      success: false, 
      error: 'Internal server error' 
    }, { status: 500 })
  }
}

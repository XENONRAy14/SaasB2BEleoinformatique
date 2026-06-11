export interface SubscriptionPlan {
  type: 'with_commitment' | 'without_commitment'
  name: string
  pricePerWorkstation: number
  commitmentMonths: number
  description: string
  features: string[]
}

export interface ZonePricing {
  zone: 1 | 2 | 3
  price: number
  postcodes: string[]
  name: string
}

export interface BillingRules {
  minimumSessionMinutes: 15
  hourlyOverageRate: number
  hoursPerWorkstationPerMonth: 1
}

export interface DashboardStats {
  totalWorkstations: number
  minutesAllocated: number
  minutesUsed: number
  minutesRemaining: number
  overageMinutes: number
  overageAmount: number
  currentPeriod: string
}

export interface SupportSessionInput {
  companyId: string
  workstationName?: string
  action1SessionId?: string
  actualDurationMinutes: number
  description?: string
  technicianName?: string
  sessionType?: 'remote' | 'onsite'
  startedAt: Date
  endedAt?: Date
}

export interface OnsiteVisitInput {
  companyId: string
  zone: 1 | 2 | 3
  description?: string
  technicianName?: string
  visitDate: Date
}

export interface Action1Organization {
  id: string
  name: string
  downloadUrl: string
}

export interface Action1Session {
  id: string
  deviceId: string
  deviceName: string
  startTime: string
  endTime?: string
  durationMinutes: number
  technicianName?: string
}

export interface StripeSubscriptionData {
  subscriptionId: string
  customerId: string
  priceId: string
  status: string
  currentPeriodStart: number
  currentPeriodEnd: number
}

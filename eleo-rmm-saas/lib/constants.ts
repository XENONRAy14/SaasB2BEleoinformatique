import { SubscriptionPlan, ZonePricing, BillingRules } from './types'

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    type: 'with_commitment',
    name: 'Formule avec Engagement 24 mois',
    pricePerWorkstation: 10000,
    commitmentMonths: 24,
    description: 'Paiement en 2 fois (12 mois d\'avance)',
    features: [
      '1 heure de support par poste par mois',
      'Mutualisation des heures au niveau entreprise',
      'Agent RMM Action1 inclus',
      'Support technique prioritaire',
      'Tarif préférentiel à 100€ HT/poste/mois'
    ]
  },
  {
    type: 'without_commitment',
    name: 'Formule sans Engagement',
    pricePerWorkstation: 12000,
    commitmentMonths: 0,
    description: 'Prélèvement mensuel automatique',
    features: [
      '1 heure de support par poste par mois',
      'Mutualisation des heures au niveau entreprise',
      'Agent RMM Action1 inclus',
      'Support technique',
      'Sans engagement - Résiliable à tout moment'
    ]
  }
]

export const ZONE_PRICING: ZonePricing[] = [
  {
    zone: 1,
    price: 5000,
    postcodes: ['13001', '13002', '13003', '13004', '13005', '13006'],
    name: 'Zone 1 - Centre Marseille'
  },
  {
    zone: 2,
    price: 7500,
    postcodes: ['13007', '13008', '13009', '13010', '13011', '13012'],
    name: 'Zone 2 - Marseille étendu'
  },
  {
    zone: 3,
    price: 9500,
    postcodes: ['13013', '13014', '13015', '13016'],
    name: 'Zone 3 - Périphérie Marseille'
  }
]

export const BILLING_RULES: BillingRules = {
  minimumSessionMinutes: 15,
  hourlyOverageRate: 6500,
  hoursPerWorkstationPerMonth: 1
}

export const COMPANY_INFO = {
  name: 'Eleo Informatique',
  email: 'contact@eleo-informatique.fr',
  phone: '+33 4 91 XX XX XX',
  address: 'Marseille / Aix-en-Provence',
  siret: 'XXX XXX XXX XXXXX'
}

export function calculateBilledDuration(actualMinutes: number): number {
  return Math.ceil(actualMinutes / BILLING_RULES.minimumSessionMinutes) * BILLING_RULES.minimumSessionMinutes
}

export function getZoneFromPostalCode(postalCode: string): 1 | 2 | 3 | null {
  for (const zone of ZONE_PRICING) {
    if (zone.postcodes.includes(postalCode)) {
      return zone.zone
    }
  }
  return null
}

export function getZonePrice(zone: 1 | 2 | 3): number {
  const zoneData = ZONE_PRICING.find(z => z.zone === zone)
  return zoneData?.price || 0
}

export function formatCurrency(cents: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR'
  }).format(cents / 100)
}

export function formatMinutesToHours(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (hours === 0) return `${mins}min`
  if (mins === 0) return `${hours}h`
  return `${hours}h${mins.toString().padStart(2, '0')}`
}

export function getCurrentPeriod(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = (now.getMonth() + 1).toString().padStart(2, '0')
  return `${year}-${month}`
}

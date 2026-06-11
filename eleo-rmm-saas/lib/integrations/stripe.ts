import Stripe from 'stripe'
import { StripeSubscriptionData } from '@/lib/types'

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY is not configured')
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2026-05-27.dahlia',
  typescript: true
})

export async function createCustomer(
  email: string,
  name: string,
  metadata?: Record<string, string>
): Promise<Stripe.Customer> {
  return await stripe.customers.create({
    email,
    name,
    metadata
  })
}

export async function createSubscription(
  customerId: string,
  priceId: string,
  quantity: number,
  metadata?: Record<string, string>
): Promise<StripeSubscriptionData> {
  const subscription = await stripe.subscriptions.create({
    customer: customerId,
    items: [
      {
        price: priceId,
        quantity
      }
    ],
    payment_behavior: 'default_incomplete',
    payment_settings: {
      save_default_payment_method: 'on_subscription'
    },
    expand: ['latest_invoice.payment_intent'],
    metadata
  })

  return {
    subscriptionId: subscription.id,
    customerId: subscription.customer as string,
    priceId: priceId,
    status: subscription.status,
    currentPeriodStart: (subscription as any).current_period_start || 0,
    currentPeriodEnd: (subscription as any).current_period_end || 0
  }
}

export async function updateSubscription(
  subscriptionId: string,
  updates: {
    quantity?: number
    priceId?: string
    metadata?: Record<string, string>
  }
): Promise<Stripe.Subscription> {
  const subscription = await stripe.subscriptions.retrieve(subscriptionId)
  
  const items: Stripe.SubscriptionUpdateParams.Item[] = []
  
  if (updates.priceId || updates.quantity) {
    items.push({
      id: subscription.items.data[0].id,
      price: updates.priceId || subscription.items.data[0].price.id,
      quantity: updates.quantity
    })
  }

  return await stripe.subscriptions.update(subscriptionId, {
    items: items.length > 0 ? items : undefined,
    metadata: updates.metadata
  })
}

export async function cancelSubscription(
  subscriptionId: string,
  immediately: boolean = false
): Promise<Stripe.Subscription> {
  if (immediately) {
    return await stripe.subscriptions.cancel(subscriptionId)
  } else {
    return await stripe.subscriptions.update(subscriptionId, {
      cancel_at_period_end: true
    })
  }
}

export async function createInvoiceItem(
  customerId: string,
  amount: number,
  description: string,
  metadata?: Record<string, string>
): Promise<Stripe.InvoiceItem> {
  return await stripe.invoiceItems.create({
    customer: customerId,
    amount,
    currency: 'eur',
    description,
    metadata
  })
}

export async function createInvoice(
  customerId: string,
  metadata?: Record<string, string>
): Promise<Stripe.Invoice> {
  return await stripe.invoices.create({
    customer: customerId,
    auto_advance: true,
    collection_method: 'charge_automatically',
    metadata
  })
}

export async function finalizeInvoice(invoiceId: string): Promise<Stripe.Invoice> {
  return await stripe.invoices.finalizeInvoice(invoiceId)
}

export async function payInvoice(invoiceId: string): Promise<Stripe.Invoice> {
  return await stripe.invoices.pay(invoiceId)
}

export async function getSubscription(subscriptionId: string): Promise<Stripe.Subscription | null> {
  try {
    return await stripe.subscriptions.retrieve(subscriptionId)
  } catch (error) {
    console.error('Error fetching subscription:', error)
    return null
  }
}

export async function getCustomer(customerId: string): Promise<Stripe.Customer | null> {
  try {
    const customer = await stripe.customers.retrieve(customerId)
    if (customer.deleted) return null
    return customer as Stripe.Customer
  } catch (error) {
    console.error('Error fetching customer:', error)
    return null
  }
}

export async function constructWebhookEvent(
  payload: string | Buffer,
  signature: string,
  webhookSecret: string
): Promise<Stripe.Event> {
  return stripe.webhooks.constructEvent(payload, signature, webhookSecret)
}

export async function createCheckoutSession(
  customerId: string,
  priceId: string,
  quantity: number,
  successUrl: string,
  cancelUrl: string,
  metadata?: Record<string, string>
): Promise<Stripe.Checkout.Session> {
  return await stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    line_items: [
      {
        price: priceId,
        quantity
      }
    ],
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata,
    allow_promotion_codes: true,
    billing_address_collection: 'required'
  })
}

export async function createPaymentIntent(
  amount: number,
  customerId: string,
  description?: string,
  metadata?: Record<string, string>
): Promise<Stripe.PaymentIntent> {
  return await stripe.paymentIntents.create({
    amount,
    currency: 'eur',
    customer: customerId,
    description,
    metadata,
    automatic_payment_methods: {
      enabled: true
    }
  })
}

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      companies: {
        Row: {
          id: string
          name: string
          email: string
          phone: string | null
          address: string | null
          postal_code: string | null
          city: string | null
          siret: string | null
          action1_org_id: string | null
          action1_download_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          email: string
          phone?: string | null
          address?: string | null
          postal_code?: string | null
          city?: string | null
          siret?: string | null
          action1_org_id?: string | null
          action1_download_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          email?: string
          phone?: string | null
          address?: string | null
          postal_code?: string | null
          city?: string | null
          siret?: string | null
          action1_org_id?: string | null
          action1_download_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      users: {
        Row: {
          id: string
          company_id: string
          email: string
          full_name: string | null
          role: 'admin' | 'user'
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          company_id: string
          email: string
          full_name?: string | null
          role?: 'admin' | 'user'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          email?: string
          full_name?: string | null
          role?: 'admin' | 'user'
          created_at?: string
          updated_at?: string
        }
      }
      subscriptions: {
        Row: {
          id: string
          company_id: string
          subscription_type: 'with_commitment' | 'without_commitment'
          workstations_count: number
          monthly_price_per_workstation: number
          total_monthly_price: number
          stripe_subscription_id: string | null
          stripe_customer_id: string | null
          stripe_price_id: string | null
          status: 'active' | 'canceled' | 'past_due' | 'unpaid' | 'trialing'
          start_date: string
          current_period_start: string | null
          current_period_end: string | null
          cancel_at: string | null
          canceled_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          company_id: string
          subscription_type: 'with_commitment' | 'without_commitment'
          workstations_count: number
          monthly_price_per_workstation: number
          total_monthly_price: number
          stripe_subscription_id?: string | null
          stripe_customer_id?: string | null
          stripe_price_id?: string | null
          status?: 'active' | 'canceled' | 'past_due' | 'unpaid' | 'trialing'
          start_date?: string
          current_period_start?: string | null
          current_period_end?: string | null
          cancel_at?: string | null
          canceled_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          subscription_type?: 'with_commitment' | 'without_commitment'
          workstations_count?: number
          monthly_price_per_workstation?: number
          total_monthly_price?: number
          stripe_subscription_id?: string | null
          stripe_customer_id?: string | null
          stripe_price_id?: string | null
          status?: 'active' | 'canceled' | 'past_due' | 'unpaid' | 'trialing'
          start_date?: string
          current_period_start?: string | null
          current_period_end?: string | null
          cancel_at?: string | null
          canceled_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      monthly_credits: {
        Row: {
          id: string
          company_id: string
          period: string
          total_minutes_allocated: number
          total_minutes_used: number
          total_minutes_remaining: number
          overage_minutes: number
          overage_amount_cents: number
          is_closed: boolean
          closed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          company_id: string
          period: string
          total_minutes_allocated?: number
          total_minutes_used?: number
          total_minutes_remaining?: number
          overage_minutes?: number
          overage_amount_cents?: number
          is_closed?: boolean
          closed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          period?: string
          total_minutes_allocated?: number
          total_minutes_used?: number
          total_minutes_remaining?: number
          overage_minutes?: number
          overage_amount_cents?: number
          is_closed?: boolean
          closed_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      support_sessions: {
        Row: {
          id: string
          company_id: string
          workstation_name: string | null
          action1_session_id: string | null
          actual_duration_minutes: number
          billed_duration_minutes: number
          description: string | null
          technician_name: string | null
          session_type: 'remote' | 'onsite'
          billing_period: string
          is_billed: boolean
          started_at: string
          ended_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          company_id: string
          workstation_name?: string | null
          action1_session_id?: string | null
          actual_duration_minutes: number
          billed_duration_minutes: number
          description?: string | null
          technician_name?: string | null
          session_type?: 'remote' | 'onsite'
          billing_period: string
          is_billed?: boolean
          started_at: string
          ended_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          workstation_name?: string | null
          action1_session_id?: string | null
          actual_duration_minutes?: number
          billed_duration_minutes?: number
          description?: string | null
          technician_name?: string | null
          session_type?: 'remote' | 'onsite'
          billing_period?: string
          is_billed?: boolean
          started_at?: string
          ended_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      onsite_visits: {
        Row: {
          id: string
          company_id: string
          zone: 1 | 2 | 3
          zone_price_cents: number
          description: string | null
          technician_name: string | null
          billing_period: string
          is_billed: boolean
          visit_date: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          company_id: string
          zone: 1 | 2 | 3
          zone_price_cents: number
          description?: string | null
          technician_name?: string | null
          billing_period: string
          is_billed?: boolean
          visit_date: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          zone?: 1 | 2 | 3
          zone_price_cents?: number
          description?: string | null
          technician_name?: string | null
          billing_period?: string
          is_billed?: boolean
          visit_date?: string
          created_at?: string
          updated_at?: string
        }
      }
      invoices: {
        Row: {
          id: string
          company_id: string
          invoice_number: string
          subscription_amount_cents: number
          overage_amount_cents: number
          onsite_visits_amount_cents: number
          total_amount_cents: number
          stripe_invoice_id: string | null
          stripe_payment_intent_id: string | null
          billing_period: string
          status: 'draft' | 'open' | 'paid' | 'void' | 'uncollectible'
          invoice_date: string
          due_date: string | null
          paid_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          company_id: string
          invoice_number: string
          subscription_amount_cents?: number
          overage_amount_cents?: number
          onsite_visits_amount_cents?: number
          total_amount_cents: number
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          billing_period: string
          status?: 'draft' | 'open' | 'paid' | 'void' | 'uncollectible'
          invoice_date?: string
          due_date?: string | null
          paid_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          invoice_number?: string
          subscription_amount_cents?: number
          overage_amount_cents?: number
          onsite_visits_amount_cents?: number
          total_amount_cents?: number
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          billing_period?: string
          status?: 'draft' | 'open' | 'paid' | 'void' | 'uncollectible'
          invoice_date?: string
          due_date?: string | null
          paid_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      workstations: {
        Row: {
          id: string
          company_id: string
          name: string
          action1_device_id: string | null
          os_name: string | null
          os_version: string | null
          last_seen_at: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          company_id: string
          name: string
          action1_device_id?: string | null
          os_name?: string | null
          os_version?: string | null
          last_seen_at?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          name?: string
          action1_device_id?: string | null
          os_name?: string | null
          os_version?: string | null
          last_seen_at?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      audit_logs: {
        Row: {
          id: string
          company_id: string | null
          user_id: string | null
          action: string
          entity_type: string | null
          entity_id: string | null
          details: Json | null
          ip_address: string | null
          user_agent: string | null
          created_at: string
        }
        Insert: {
          id?: string
          company_id?: string | null
          user_id?: string | null
          action: string
          entity_type?: string | null
          entity_id?: string | null
          details?: Json | null
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          company_id?: string | null
          user_id?: string | null
          action?: string
          entity_type?: string | null
          entity_id?: string | null
          details?: Json | null
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      calculate_billed_duration: {
        Args: {
          actual_minutes: number
        }
        Returns: number
      }
      get_current_period: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      initialize_monthly_credits: {
        Args: {
          p_company_id: string
          p_period: string
          p_workstations_count: number
        }
        Returns: void
      }
      reset_monthly_credits: {
        Args: Record<PropertyKey, never>
        Returns: void
      }
    }
    Enums: {
      [_ in never]: never
    }
  }
}

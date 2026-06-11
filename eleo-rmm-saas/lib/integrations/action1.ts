import axios, { AxiosInstance } from 'axios'
import { Action1Organization, Action1Session } from '@/lib/types'

class Action1Client {
  private client: AxiosInstance

  constructor() {
    const apiKey = process.env.ACTION1_API_KEY
    const apiUrl = process.env.ACTION1_API_URL || 'https://api.action1.com/v1'

    if (!apiKey) {
      throw new Error('ACTION1_API_KEY is not configured')
    }

    this.client = axios.create({
      baseURL: apiUrl,
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      timeout: 30000
    })
  }

  async createOrganization(companyName: string, companyEmail: string): Promise<Action1Organization> {
    try {
      const response = await this.client.post('/organizations', {
        name: companyName,
        contact_email: companyEmail,
        settings: {
          auto_update_agents: true,
          allow_remote_control: true
        }
      })

      const orgData = response.data
      
      return {
        id: orgData.id,
        name: orgData.name,
        downloadUrl: orgData.agent_download_url || ''
      }
    } catch (error) {
      console.error('Error creating Action1 organization:', error)
      throw new Error('Failed to create Action1 organization')
    }
  }

  async getOrganization(orgId: string): Promise<Action1Organization | null> {
    try {
      const response = await this.client.get(`/organizations/${orgId}`)
      const orgData = response.data

      return {
        id: orgData.id,
        name: orgData.name,
        downloadUrl: orgData.agent_download_url || ''
      }
    } catch (error) {
      console.error('Error fetching Action1 organization:', error)
      return null
    }
  }

  async getAgentDownloadUrl(orgId: string): Promise<string | null> {
    try {
      const response = await this.client.get(`/organizations/${orgId}/agent-download`)
      return response.data.download_url || null
    } catch (error) {
      console.error('Error fetching agent download URL:', error)
      return null
    }
  }

  async listDevices(orgId: string): Promise<any[]> {
    try {
      const response = await this.client.get(`/organizations/${orgId}/devices`)
      return response.data.devices || []
    } catch (error) {
      console.error('Error listing devices:', error)
      return []
    }
  }

  async getDevice(orgId: string, deviceId: string): Promise<any | null> {
    try {
      const response = await this.client.get(`/organizations/${orgId}/devices/${deviceId}`)
      return response.data
    } catch (error) {
      console.error('Error fetching device:', error)
      return null
    }
  }

  async listSessions(orgId: string, startDate?: Date, endDate?: Date): Promise<Action1Session[]> {
    try {
      const params: any = {}
      
      if (startDate) {
        params.start_date = startDate.toISOString()
      }
      
      if (endDate) {
        params.end_date = endDate.toISOString()
      }

      const response = await this.client.get(`/organizations/${orgId}/sessions`, { params })
      
      const sessions = response.data.sessions || []
      
      return sessions.map((session: any) => ({
        id: session.id,
        deviceId: session.device_id,
        deviceName: session.device_name || 'Unknown',
        startTime: session.start_time,
        endTime: session.end_time,
        durationMinutes: session.duration_minutes || 0,
        technicianName: session.technician_name
      }))
    } catch (error) {
      console.error('Error listing sessions:', error)
      return []
    }
  }

  async getSession(orgId: string, sessionId: string): Promise<Action1Session | null> {
    try {
      const response = await this.client.get(`/organizations/${orgId}/sessions/${sessionId}`)
      const session = response.data

      return {
        id: session.id,
        deviceId: session.device_id,
        deviceName: session.device_name || 'Unknown',
        startTime: session.start_time,
        endTime: session.end_time,
        durationMinutes: session.duration_minutes || 0,
        technicianName: session.technician_name
      }
    } catch (error) {
      console.error('Error fetching session:', error)
      return null
    }
  }

  async deleteOrganization(orgId: string): Promise<boolean> {
    try {
      await this.client.delete(`/organizations/${orgId}`)
      return true
    } catch (error) {
      console.error('Error deleting Action1 organization:', error)
      return false
    }
  }
}

export const action1Client = new Action1Client()

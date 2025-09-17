const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

export interface ApiResponse<T> {
  data?: T
  error?: string
  message?: string
}

export interface User {
  id: number
  email: string
  full_name: string
  role: "analyst" | "manager" | "admin"
  is_active: boolean
}

export interface TrafficData {
  id: number
  page_url: string
  date: string
  views: number
  unique_visitors: number
  bounce_rate: number
  avg_session_duration: number
}

export interface Forecast {
  id: number
  page_url: string
  forecast_date: string
  predicted_views: number
  confidence_interval_lower: number
  confidence_interval_upper: number
  model_used: string
  accuracy_score?: number
}

export interface MLModel {
  id: number
  name: string
  model_type: "ARIMA" | "LSTM" | "Hybrid"
  performance_metrics: Record<string, number>
  is_active: boolean
  created_at: string
}

class ApiClient {
  private baseUrl: string
  private token: string | null = null

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl
    if (typeof window !== "undefined") {
      this.token = localStorage.getItem("auth_token")
    }
  }

  setToken(token: string) {
    this.token = token
    if (typeof window !== "undefined") {
      localStorage.setItem("auth_token", token)
    }
  }

  clearToken() {
    this.token = null
    if (typeof window !== "undefined") {
      localStorage.removeItem("auth_token")
    }
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`
    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...options.headers,
    }

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      })

      const data = await response.json()

      if (!response.ok) {
        return { error: data.detail || "An error occurred" }
      }

      return { data }
    } catch (error) {
      return { error: "Network error occurred" }
    }
  }

  // Authentication endpoints
  async login(email: string, password: string): Promise<ApiResponse<{ access_token: string; user: User }>> {
    return this.request("/api/auth/login", {
      method: "POST",
      // No need to set Content-Type header manually, 
      // it will be set to 'application/json' by default when using a JSON string in the body.
      body: JSON.stringify({ email, password }), // Send a JSON string with the correct field names
    })
  }

  async getCurrentUser(): Promise<ApiResponse<User>> {
    return this.request("/api/auth/me")
  }

  async logout(): Promise<ApiResponse<{ message: string }>> {
    const result = await this.request("/api/auth/logout", { method: "POST" })
    this.clearToken()
    return result
  }

  // Dashboard endpoints
  async getDashboardStats(): Promise<ApiResponse<any>> {
    return this.request("/api/dashboard/stats")
  }

  async getTrafficTrends(days = 30): Promise<ApiResponse<any>> {
    return this.request(`/api/dashboard/trends?days=${days}`)
  }

  // Traffic data endpoints
  async getTrafficData(page?: number, limit?: number): Promise<ApiResponse<TrafficData[]>> {
    const params = new URLSearchParams()
    if (page) params.append("page", page.toString())
    if (limit) params.append("limit", limit.toString())

    return this.request(`/api/traffic/data?${params.toString()}`)
  }

  async uploadTrafficData(file: File): Promise<ApiResponse<{ message: string }>> {
    const formData = new FormData()
    formData.append("file", file)

    return this.request("/api/traffic/import/csv", {
      method: "POST",
      headers: {},
      body: formData,
    })
  }

  // Forecasts endpoints
  async getForecasts(page_url?: string): Promise<ApiResponse<Forecast[]>> {
    const params = page_url ? `?page_url=${encodeURIComponent(page_url)}` : ""
    return this.request(`/api/forecasts${params}`)
  }

  // Models endpoints
  async getModels(): Promise<ApiResponse<MLModel[]>> {
    return this.request("/api/models")
  }

  async trainModel(data: { model_type: string; page_url: string }): Promise<ApiResponse<any>> {
    return this.request("/api/models/train", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async makePrediction(data: { model_id: number; page_url: string; days_ahead: number }): Promise<ApiResponse<any>> {
    return this.request("/api/models/predict", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  // Reports endpoints
  async getReports(): Promise<ApiResponse<any[]>> {
    return this.request("/api/reports")
  }

  async generateReport(data: { report_type: string; date_range: { start: string; end: string } }): Promise<
    ApiResponse<any>
  > {
    return this.request("/api/reports/generate", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  // Alerts endpoints
  async getAlerts(): Promise<ApiResponse<any[]>> {
    return this.request("/api/alerts")
  }

  async createAlert(data: any): Promise<ApiResponse<any>> {
    return this.request("/api/alerts", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }
}

export const apiClient = new ApiClient()

export const api = apiClient

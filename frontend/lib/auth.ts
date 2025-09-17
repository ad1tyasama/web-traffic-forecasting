import { apiClient, type User } from "./api"

export interface AuthState {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
}

export interface LoginCredentials {
  email: string
  password: string
}

class AuthManager {
  private listeners: Array<(state: AuthState) => void> = []
  private state: AuthState = {
    user: null,
    isLoading: true,
    isAuthenticated: false,
  }

  constructor() {
    this.initializeAuth()
  }

  private async initializeAuth() {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null

    if (token) {
      apiClient.setToken(token)
      const response = await apiClient.getCurrentUser()

      if (response.data) {
        this.setState({
          user: response.data,
          isLoading: false,
          isAuthenticated: true,
        })
      } else {
        // Token is invalid, clear it
        this.clearAuth()
      }
    } else {
      this.setState({
        user: null,
        isLoading: false,
        isAuthenticated: false,
      })
    }
  }

  private setState(newState: Partial<AuthState>) {
    this.state = { ...this.state, ...newState }
    this.listeners.forEach((listener) => listener(this.state))
  }

  subscribe(listener: (state: AuthState) => void) {
    this.listeners.push(listener)
    // Immediately call with current state
    listener(this.state)

    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener)
    }
  }

  getState(): AuthState {
    return this.state
  }

  async login(credentials: LoginCredentials): Promise<{ success: boolean; error?: string }> {
    this.setState({ isLoading: true })

    const response = await apiClient.login(credentials.email, credentials.password)

    if (response.data) {
      const { access_token, user } = response.data
      apiClient.setToken(access_token)

      this.setState({
        user,
        isLoading: false,
        isAuthenticated: true,
      })

      return { success: true }
    } else {
      this.setState({ isLoading: false })
      return { success: false, error: response.error || "Login failed" }
    }
  }

  async logout(): Promise<void> {
    this.setState({ isLoading: true })

    await apiClient.logout()
    this.clearAuth()
  }

  private clearAuth() {
    apiClient.clearToken()
    this.setState({
      user: null,
      isLoading: false,
      isAuthenticated: false,
    })
  }

  hasRole(role: string): boolean {
    return this.state.user?.role === role
  }

  hasAnyRole(roles: string[]): boolean {
    return this.state.user ? roles.includes(this.state.user.role) : false
  }
}

export const authManager = new AuthManager()

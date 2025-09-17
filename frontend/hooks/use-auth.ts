"use client"

import { useState, useEffect } from "react"
import { authManager, type AuthState, type LoginCredentials } from "@/lib/auth"

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>(authManager.getState())

  useEffect(() => {
    const unsubscribe = authManager.subscribe(setAuthState)
    return unsubscribe
  }, [])

  const login = async (credentials: LoginCredentials) => {
    return authManager.login(credentials)
  }

  const logout = async () => {
    await authManager.logout()
  }

  const hasRole = (role: string) => {
    return authManager.hasRole(role)
  }

  const hasAnyRole = (roles: string[]) => {
    return authManager.hasAnyRole(roles)
  }

  return {
    ...authState,
    login,
    logout,
    hasRole,
    hasAnyRole,
  }
}

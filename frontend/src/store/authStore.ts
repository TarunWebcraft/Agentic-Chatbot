import { create } from 'zustand'
import type { AuthUser, LoginPayload, SignupPayload } from '@/types'
import { authApi, tokenStore } from '@/services/auth'

interface AuthStore {
  user: AuthUser | null
  token: string | null
  status: 'idle' | 'hydrating' | 'authenticated' | 'unauthenticated'
  error: string | null

  hydrate: () => Promise<void>
  login: (payload: LoginPayload) => Promise<void>
  signup: (payload: SignupPayload) => Promise<void>
  logout: () => void
  clearError: () => void
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  token: null,
  status: 'idle',
  error: null,

  hydrate: async () => {
    const token = tokenStore.get()
    if (!token) {
      set({ status: 'unauthenticated' })
      return
    }
    set({ status: 'hydrating', token })
    try {
      const user = await authApi.me(token)
      set({ user, token, status: 'authenticated', error: null })
    } catch {
      tokenStore.clear()
      set({ user: null, token: null, status: 'unauthenticated' })
    }
  },

  login: async (payload) => {
    set({ error: null })
    try {
      const res = await authApi.login(payload)
      tokenStore.set(res.access_token)
      set({ user: res.user, token: res.access_token, status: 'authenticated', error: null })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed'
      set({ error: message })
      throw err
    }
  },

  signup: async (payload) => {
    set({ error: null })
    try {
      const res = await authApi.signup(payload)
      tokenStore.set(res.access_token)
      set({ user: res.user, token: res.access_token, status: 'authenticated', error: null })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Signup failed'
      set({ error: message })
      throw err
    }
  },

  logout: () => {
    tokenStore.clear()
    set({ user: null, token: null, status: 'unauthenticated', error: null })
  },

  clearError: () => set({ error: null }),
}))

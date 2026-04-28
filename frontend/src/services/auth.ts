import type { AuthResponse, AuthUser, LoginPayload, SignupPayload } from '@/types'

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000'
const TOKEN_KEY = 'axon-token'

export const tokenStore = {
  get: (): string | null =>
    typeof window === 'undefined' ? null : localStorage.getItem(TOKEN_KEY),
  set: (token: string) => {
    if (typeof window !== 'undefined') localStorage.setItem(TOKEN_KEY, token)
  },
  clear: () => {
    if (typeof window !== 'undefined') localStorage.removeItem(TOKEN_KEY)
  },
}

async function unwrap<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    const detail = body?.detail
    if (typeof detail === 'string') throw new Error(detail)
    if (Array.isArray(detail) && detail[0]?.msg) throw new Error(detail[0].msg)
    throw new Error(`Request failed (${res.status})`)
  }
  return res.json() as Promise<T>
}

export const authApi = {
  signup: (payload: SignupPayload): Promise<AuthResponse> =>
    fetch(`${BASE}/api/v1/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).then(unwrap<AuthResponse>),

  login: (payload: LoginPayload): Promise<AuthResponse> =>
    fetch(`${BASE}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).then(unwrap<AuthResponse>),

  me: (token: string): Promise<AuthUser> =>
    fetch(`${BASE}/api/v1/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    }).then(unwrap<AuthUser>),
}

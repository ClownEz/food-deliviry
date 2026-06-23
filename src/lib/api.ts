const BASE = 'http://localhost:8000'

function getToken(): string | null {
  return localStorage.getItem('token')
}

export { getToken };

export function setToken(token: string | null) {
  if (token) {
    localStorage.setItem('token', token)
  } else {
    localStorage.removeItem('token')
  }
}

export async function api<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const token = getToken()
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    const message = Array.isArray(err.detail)
      ? err.detail.map((d: { msg?: string }) => d.msg).join('; ')
      : err.detail || 'Something went wrong'
    throw new Error(message)
  }

  if (res.status === 204) return undefined as T

  return res.json()
}

import { apiRequest } from './apiClient'

export async function exchangeGoogleIdToken(idToken) {
  return apiRequest('/auth/google', {
    method: 'POST',
    body: { idToken },
  })
}

export async function getCurrentUser() {
  const response = await apiRequest('/auth/me')
  return response.user
}

export async function logoutFromServer() {
  return apiRequest('/auth/logout', { method: 'POST' })
}

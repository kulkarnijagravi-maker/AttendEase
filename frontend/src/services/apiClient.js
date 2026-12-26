const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '')

export async function apiRequest(path, options = {}) {
  const headers = {
    Accept: 'application/json',
    ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...options.headers,
  }
  const requestOptions = {
    ...options,
    credentials: 'include',
    headers,
  }

  if (options.body !== undefined && typeof options.body !== 'string') {
    requestOptions.body = JSON.stringify(options.body)
  }

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, requestOptions)
  } catch {
    throw new Error('Unable to reach the AttendEase server. Check that the backend is running.')
  }

  let data
  try {
    data = await response.json()
  } catch {
    throw new Error('The AttendEase server returned an invalid response.')
  }

  if (!response.ok) {
    const message =
      typeof data.error === 'string'
        ? data.error
        : typeof data.error?.message === 'string'
          ? data.error.message
          : 'The AttendEase request failed.'
    const error = new Error(message)
    error.status = response.status
    error.code = data.error?.code
    throw error
  }

  return data
}

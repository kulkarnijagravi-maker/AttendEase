import {
  authenticateGoogleUser,
  GoogleAuthenticationError,
} from '../services/authService.js'
import {
  createSessionToken,
  getClearSessionCookieOptions,
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
} from '../utils/session.js'

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    profilePicture: user.profilePicture || null,
    attendanceTarget: user.attendanceTarget,
  }
}

export async function loginWithGoogle(request, response) {
  const body = request.body
  if (
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body) ||
    Object.keys(body).length !== 1 ||
    typeof body.idToken !== 'string' ||
    body.idToken.length === 0 ||
    body.idToken.length > 8192
  ) {
    return response.status(400).json({ error: 'Invalid authentication request.' })
  }

  try {
    const user = await authenticateGoogleUser(body.idToken)
    const sessionToken = createSessionToken(user.id)

    response.set('Cache-Control', 'no-store')
    response.cookie(SESSION_COOKIE_NAME, sessionToken, getSessionCookieOptions())
    return response.status(200).json({ user: publicUser(user) })
  } catch (error) {
    if (error instanceof GoogleAuthenticationError) {
      return response.status(401).json({ error: 'Google authentication failed.' })
    }

    return response.status(500).json({ error: 'Authentication service unavailable.' })
  }
}

export function getCurrentUser(request, response) {
  response.set('Cache-Control', 'no-store')
  return response.status(200).json({ user: publicUser(request.user) })
}

export function logout(_request, response) {
  response.set('Cache-Control', 'no-store')
  response.clearCookie(SESSION_COOKIE_NAME, getClearSessionCookieOptions())
  return response.status(200).json({ message: 'Signed out.' })
}

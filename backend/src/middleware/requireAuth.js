import User from '../models/User.js'
import { SESSION_COOKIE_NAME, verifySessionToken } from '../utils/session.js'

export async function requireAuth(request, response, next) {
  const claims = verifySessionToken(request.cookies?.[SESSION_COOKIE_NAME])

  if (!claims) {
    return response.status(401).json({ error: 'Authentication required.' })
  }

  try {
    const user = await User.findById(claims.sub)

    if (!user) {
      return response.status(401).json({ error: 'Authentication required.' })
    }

    request.user = user
    return next()
  } catch {
    return response.status(500).json({ error: 'Authentication service unavailable.' })
  }
}

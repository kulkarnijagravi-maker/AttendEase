import { createHmac, timingSafeEqual } from 'node:crypto'
import { env } from '../config/env.js'

export const SESSION_COOKIE_NAME = 'attendease_session'

const SESSION_TTL_SECONDS = 24 * 60 * 60

function sign(payload) {
  return createHmac('sha256', env.sessionSecret).update(payload).digest('base64url')
}

export function createSessionToken(userId) {
  const payload = Buffer.from(JSON.stringify({
    sub: userId,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  })).toString('base64url')

  return `${payload}.${sign(payload)}`
}

export function verifySessionToken(token) {
  if (typeof token !== 'string' || token.length > 2048) return null

  const [payload, signature, extra] = token.split('.')
  if (!payload || !signature || extra !== undefined) return null

  const expectedSignature = Buffer.from(sign(payload), 'base64url')
  const receivedSignature = Buffer.from(signature, 'base64url')
  if (
    expectedSignature.length !== receivedSignature.length ||
    !timingSafeEqual(expectedSignature, receivedSignature)
  ) {
    return null
  }

  try {
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    if (
      typeof claims.sub !== 'string' ||
      !/^[a-f\d]{24}$/i.test(claims.sub) ||
      !Number.isInteger(claims.exp) ||
      claims.exp <= Math.floor(Date.now() / 1000)
    ) {
      return null
    }

    return claims
  } catch {
    return null
  }
}

export function getSessionCookieOptions() {
  const production = env.nodeEnv === 'production'

  return {
    httpOnly: true,
    secure: production,
    sameSite: production ? 'none' : 'lax',
    path: '/api',
    maxAge: SESSION_TTL_SECONDS * 1000,
  }
}

export function getClearSessionCookieOptions() {
  const { httpOnly, secure, sameSite, path } = getSessionCookieOptions()
  return { httpOnly, secure, sameSite, path }
}

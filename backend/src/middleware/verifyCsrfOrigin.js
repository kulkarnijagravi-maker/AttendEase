import { env } from '../config/env.js'

const trustedOrigin = new URL(env.frontendUrl).origin

function isTrustedReferer(referer) {
  if (!referer) return false

  try {
    return new URL(referer).origin === trustedOrigin
  } catch {
    return false
  }
}

export function verifyCsrfOrigin(request, response, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
    return next()
  }

  const origin = request.get('origin')
  const isTrusted = origin ? origin === trustedOrigin : isTrustedReferer(request.get('referer'))

  if (!isTrusted) {
    return response.status(403).json({ error: 'Request origin is not allowed.' })
  }

  return next()
}

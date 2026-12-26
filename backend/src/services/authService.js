import { OAuth2Client } from 'google-auth-library'
import { env } from '../config/env.js'
import User from '../models/User.js'

const googleClient = new OAuth2Client(env.googleClientId)

export class GoogleAuthenticationError extends Error {}

function isDuplicateKeyError(error) {
  return error && typeof error === 'object' && error.code === 11000
}

export async function authenticateGoogleUser(idToken) {
  let payload

  try {
    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: env.googleClientId,
    })
    payload = ticket.getPayload()
  } catch {
    throw new GoogleAuthenticationError()
  }

  if (
    !payload ||
    typeof payload.sub !== 'string' ||
    !payload.sub ||
    typeof payload.name !== 'string' ||
    !payload.name.trim() ||
    typeof payload.email !== 'string' ||
    !payload.email.trim() ||
    payload.email_verified !== true
  ) {
    throw new GoogleAuthenticationError()
  }

  let user = await User.findOne({ googleId: payload.sub })
  const profilePicture = typeof payload.picture === 'string' ? payload.picture : undefined

  if (!user) {
    user = new User({
      googleId: payload.sub,
      name: payload.name,
      email: payload.email,
      ...(profilePicture ? { profilePicture } : {}),
    })
  } else {
    user.name = payload.name
    user.email = payload.email
    if (profilePicture) user.profilePicture = profilePicture
  }

  try {
    await user.save()
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new GoogleAuthenticationError()
    }
    throw error
  }

  return user
}

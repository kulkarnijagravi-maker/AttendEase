import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'

dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)) })

const port = Number(process.env.PORT || 5000)
const googleClientId = process.env.GOOGLE_CLIENT_ID
const sessionSecret = process.env.SESSION_SECRET

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.')
}

if (!googleClientId || googleClientId === 'your_google_oauth_client_id') {
  throw new Error('GOOGLE_CLIENT_ID must be configured.')
}

if (
  !sessionSecret ||
  sessionSecret === 'replace_with_a_random_64_character_secret' ||
  Buffer.byteLength(sessionSecret, 'utf8') < 32
) {
  throw new Error('SESSION_SECRET must contain at least 32 bytes.')
}

export const env = Object.freeze({
  port,
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  mongoUri: process.env.MONGODB_URI,
  googleClientId,
  sessionSecret,
})

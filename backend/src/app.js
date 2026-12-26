import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import { rateLimit } from 'express-rate-limit'
import helmet from 'helmet'
import { env } from './config/env.js'
import { verifyCsrfOrigin } from './middleware/verifyCsrfOrigin.js'
import apiRoutes from './routes/apiRoutes.js'

const app = express()

app.use(helmet())
app.use(cors({
  origin: (origin, callback) => {
    callback(null, !origin || origin === env.frontendUrl)
  },
  credentials: true,
}))
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
}))
app.use(express.json())
app.use(cookieParser())
app.use(verifyCsrfOrigin)
app.use('/api', apiRoutes)

export default app

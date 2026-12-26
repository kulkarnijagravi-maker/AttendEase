import mongoose from 'mongoose'

export function getHealth(_request, response) {
  const databaseConnected = mongoose.connection.readyState === 1

  response.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? 'ok' : 'degraded',
    api: 'ok',
    database: databaseConnected ? 'connected' : 'disconnected',
  })
}

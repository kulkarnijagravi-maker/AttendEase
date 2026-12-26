import mongoose from 'mongoose'
import { env } from './env.js'

export async function connectToDatabase() {
  if (!env.mongoUri || !/^mongodb(\+srv)?:\/\//.test(env.mongoUri)) {
    throw new Error('MONGODB_URI must be configured with a valid MongoDB connection string.')
  }

  await mongoose.connect(env.mongoUri)

  let hello
  try {
    hello = await mongoose.connection.db.admin().command({ hello: 1 })
  } catch (error) {
    await mongoose.disconnect()
    throw error
  }
  const supportsTransactions =
    (typeof hello.setName === 'string' || hello.msg === 'isdbgrid') &&
    typeof hello.logicalSessionTimeoutMinutes === 'number'

  if (!supportsTransactions) {
    await mongoose.disconnect()
    throw new Error('MongoDB deployment must support transactions.')
  }
}

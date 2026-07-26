// Single shared Prisma instance for the whole app
// Import this everywhere instead of creating new PrismaClient() each time

const { PrismaClient } = require('@prisma/client')

const prisma = global.prisma || new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
})

if (process.env.NODE_ENV !== 'production') {
  global.prisma = prisma
}

module.exports = prisma

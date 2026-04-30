import { prisma } from '../client'

export async function createAlert(data: {
  tickerId: string
  setupId?: number
  timeframe: string
  alertType: string
  message: string
  severity: string
  metadata?: string
}) {
  return prisma.alert.create({ data })
}

export async function getRecentAlerts(limit = 50) {
  return prisma.alert.findMany({
    include: { ticker: { select: { id: true, name: true } } },
    orderBy: { triggeredAt: 'desc' },
    take: limit,
  })
}

export async function acknowledgeAlert(id: number) {
  return prisma.alert.update({ where: { id }, data: { acknowledged: true } })
}

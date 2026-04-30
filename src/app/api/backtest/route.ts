import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/client'

export async function POST(req: NextRequest) {
  const body = await req.json()

  const run = await prisma.backtestRun.create({
    data: {
      name: body.name,
      parameters: JSON.stringify(body.parameters),
      startDate: new Date(body.parameters.startDate),
      endDate: new Date(body.parameters.endDate),
      universe: body.parameters.universe ?? 'sp500',
      status: 'pending',
    },
  })

  // Run async in background
  runBacktestAsync(run.id, body.parameters).catch((err) => {
    console.error('[Backtest] Error:', err)
  })

  return NextResponse.json({ runId: run.id, status: 'pending' }, { status: 202 })
}

export async function GET() {
  const runs = await prisma.backtestRun.findMany({
    orderBy: { createdAt: 'desc' },
    take: 20,
  })
  return NextResponse.json({ runs })
}

async function runBacktestAsync(runId: number, params: Record<string, unknown>) {
  const { runBacktest } = await import('@/lib/backtest/engine')
  await runBacktest(runId, params)
}

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/client'

export async function GET() {
  const watchlists = await prisma.watchlist.findMany({
    include: {
      tickers: {
        include: { ticker: { select: { id: true, name: true, sector: true } } },
        orderBy: { sortOrder: 'asc' },
      },
    },
    orderBy: { createdAt: 'asc' },
  })
  return NextResponse.json({ watchlists })
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const wl = await prisma.watchlist.create({
    data: {
      name: body.name,
      description: body.description,
      isAlgo: (body.isAlgo ?? false) as boolean,
      algoRules: body.algoRules ? JSON.stringify(body.algoRules) : null,
    },
  })

  if (body.tickers?.length) {
    for (let i = 0; i < body.tickers.length; i++) {
      await prisma.watchlistTicker.upsert({
        where: { watchlistId_tickerId: { watchlistId: wl.id, tickerId: body.tickers[i] } },
        create: { watchlistId: wl.id, tickerId: body.tickers[i], sortOrder: i },
        update: { sortOrder: i },
      })
    }
  }

  return NextResponse.json({ watchlist: wl }, { status: 201 })
}

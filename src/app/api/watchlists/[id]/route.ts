import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/client'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const wl = await prisma.watchlist.findUnique({
    where: { id: parseInt(params.id) },
    include: {
      tickers: {
        include: { ticker: true },
        orderBy: { sortOrder: 'asc' },
      },
    },
  })
  if (!wl) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ watchlist: wl })
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const id = parseInt(params.id)
  const body = await req.json()

  const wl = await prisma.watchlist.update({
    where: { id },
    data: {
      name: body.name,
      description: body.description,
    },
  })

  if (body.tickers) {
    await prisma.watchlistTicker.deleteMany({ where: { watchlistId: id } })
    if (body.tickers.length) {
      for (let i = 0; i < body.tickers.length; i++) {
        await prisma.watchlistTicker.create({
          data: { watchlistId: id, tickerId: body.tickers[i] as string, sortOrder: i },
        })
      }
    }
  }

  return NextResponse.json({ watchlist: wl })
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  await prisma.watchlist.delete({ where: { id: parseInt(params.id) } })
  return NextResponse.json({ ok: true })
}

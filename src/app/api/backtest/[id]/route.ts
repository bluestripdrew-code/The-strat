import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/client'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const id = parseInt(params.id)
  const run = await prisma.backtestRun.findUnique({
    where: { id },
    include: {
      trades: {
        orderBy: { entryDate: 'asc' },
        take: 500,
      },
    },
  })
  if (!run) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ run })
}

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/client'

export async function GET() {
  const views = await prisma.scannerView.findMany({
    orderBy: { createdAt: 'asc' },
  })
  return NextResponse.json({ views })
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const view = await prisma.scannerView.create({
    data: {
      name: body.name,
      description: body.description,
      isDefault: body.isDefault ?? false,
      filters: JSON.stringify(body.filters ?? {}),
      columns: JSON.stringify(body.columns ?? []),
      sortBy: body.sortBy ?? 'detectedAt',
      sortDir: body.sortDir ?? 'desc',
    },
  })
  return NextResponse.json({ view }, { status: 201 })
}

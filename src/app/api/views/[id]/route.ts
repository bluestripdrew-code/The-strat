import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/client'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const view = await prisma.scannerView.findUnique({ where: { id: parseInt(params.id) } })
  if (!view) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ view })
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json()
  const view = await prisma.scannerView.update({
    where: { id: parseInt(params.id) },
    data: {
      name: body.name,
      description: body.description,
      filters: body.filters ? JSON.stringify(body.filters) : undefined,
      columns: body.columns ? JSON.stringify(body.columns) : undefined,
      sortBy: body.sortBy,
      sortDir: body.sortDir,
    },
  })
  return NextResponse.json({ view })
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  await prisma.scannerView.delete({ where: { id: parseInt(params.id) } })
  return NextResponse.json({ ok: true })
}

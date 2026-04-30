import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db/client'
import { streamExplanation } from '@/lib/ai/claude-client'
import { buildExplainPrompt, STRAT_SYSTEM_PROMPT } from '@/lib/ai/prompts'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    return new Response('ANTHROPIC_API_KEY not configured', { status: 503 })
  }

  const { setupId } = await req.json()
  if (!setupId) {
    return new Response('setupId required', { status: 400 })
  }

  const setup = await prisma.setup.findUnique({
    where: { id: setupId },
    include: { ticker: { select: { id: true, name: true, sector: true } } },
  })

  if (!setup) {
    return new Response('Setup not found', { status: 404 })
  }

  let mtfSnapshot: Record<string, string> | undefined
  let mtfScore: number | undefined
  try {
    if (setup.mtfAlignment) {
      mtfSnapshot = JSON.parse(setup.mtfAlignment)
      mtfScore = Object.keys(mtfSnapshot ?? {}).length
    }
  } catch { /* ignore */ }

  const prompt = buildExplainPrompt({
    tickerId: setup.tickerId,
    sector: setup.ticker.sector,
    timeframe: setup.timeframe,
    comboString: setup.comboString,
    setupType: setup.setupType,
    direction: setup.direction,
    magnitudePct: setup.magnitudePct,
    signalLevel: setup.signalLevel,
    currentPrice: setup.currentPrice,
    inForce: setup.inForce,
    inForceTimeframe: setup.inForceTimeframe,
    mtfScore,
    mtfSnapshot,
  })

  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(controller) {
      let fullResponse = ''
      try {
        for await (const text of streamExplanation(prompt, STRAT_SYSTEM_PROMPT)) {
          fullResponse += text
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text })}\n\n`))
        }

        // Persist AI analysis
        await prisma.aIAnalysis.create({
          data: {
            tickerId: setup.tickerId,
            setupId: setup.id,
            prompt,
            response: fullResponse,
            model: 'claude-sonnet-4-6',
          },
        }).catch(() => { /* non-critical */ })

        controller.enqueue(encoder.encode('data: [DONE]\n\n'))
        controller.close()
      } catch (err) {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: String(err) })}\n\n`))
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  })
}

import Anthropic from '@anthropic-ai/sdk'

let client: Anthropic | null = null

function getClient(): Anthropic {
  if (!client) {
    client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  }
  return client
}

export async function* streamExplanation(
  userPrompt: string,
  systemPrompt: string
): AsyncGenerator<string> {
  const anthropic = getClient()

  const stream = await anthropic.messages.stream({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: systemPrompt,
    messages: [{ role: 'user', content: userPrompt }],
  })

  for await (const chunk of stream) {
    if (
      chunk.type === 'content_block_delta' &&
      chunk.delta.type === 'text_delta'
    ) {
      yield chunk.delta.text
    }
  }
}

export async function generateExplanation(
  userPrompt: string,
  systemPrompt: string
): Promise<string> {
  const parts: string[] = []
  for await (const text of streamExplanation(userPrompt, systemPrompt)) {
    parts.push(text)
  }
  return parts.join('')
}

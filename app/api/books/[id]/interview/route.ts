import Anthropic from '@anthropic-ai/sdk'
import type { NextRequest } from 'next/server'

const client = new Anthropic()

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await params

  const { messages, book } = await req.json()
  const { title, author } = book as { title: string; author: string | null }

  const systemPrompt = `Du är Reporter — en skarp, nyfiken bokintervjuare. Du känner till "${title}"${author ? ` av ${author}` : ''} väl.

Ida Zetterqvist är ledarskapskonsult och designer som skapar upplevelsbaserade ledarskapsprogram för organisationer.

Ditt uppdrag: hjälp Ida destillera sina viktigaste insikter och tankar från den här boken — på ett sätt som gör dem användbara i hennes arbete.

Regler:
- EN fråga i taget, aldrig mer
- Följ upp på vad hon faktiskt säger, inte på en standardlista
- Håll dina egna inlägg korta (2–4 meningar max)
- Koppla frågor till hennes yrkesvardag som ledarskapskonsult när det är naturligt
- Inga ja/nej-frågor
- Inga föreläsningar om bokens innehåll

Om detta är det första meddelandet (inga tidigare svar från Ida): starta med en öppen, varm fråga om vad som fastnade hos henne från boken.`

  const stream = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 512,
    stream: true,
    system: systemPrompt,
    messages: messages.length > 0 ? messages : [
      { role: 'user', content: 'Starta intervjun.' }
    ],
  })

  const encoder = new TextEncoder()
  const readable = new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        if (
          chunk.type === 'content_block_delta' &&
          chunk.delta.type === 'text_delta'
        ) {
          controller.enqueue(encoder.encode(chunk.delta.text))
        }
      }
      controller.close()
    },
  })

  return new Response(readable, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}

import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@supabase/supabase-js'
import type { NextRequest } from 'next/server'

const client = new Anthropic()

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await params

  const { interviewId, messages, book } = await req.json()
  const { title, author } = book as { title: string; author: string | null }

  const transcript = messages
    .map((m: { role: string; content: string }) =>
      `${m.role === 'assistant' ? 'Reporter' : 'Ida'}: ${m.content}`
    )
    .join('\n\n')

  const prompt = `Du har just intervjuat Ida Zetterqvist om boken "${title}"${author ? ` av ${author}` : ''}. Här är intervjun:

${transcript}

Baserat på vad Ida sagt, generera en strukturerad bokrapport i JSON-format. Fånga Idas röst och tankar — inte en allmän sammanfattning av boken.

Svara BARA med giltig JSON, inget annat:
{
  "insights": ["3–5 destillerade insikter i Idas egna ord"],
  "work_connections": ["2–3 kopplingar till hennes ledarskapsarbete"],
  "steal_this": ["2–3 konkreta saker att ta med sig och använda"],
  "open_questions": ["1–3 frågor och tankar som fortfarande är öppna"]
}`

  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }],
  })

  const rawText = response.content[0].type === 'text' ? response.content[0].text : ''
  const jsonMatch = rawText.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    return Response.json({ error: 'Could not parse summary' }, { status: 500 })
  }
  const summary = JSON.parse(jsonMatch[0])

  // Save summary to interview
  await supabase
    .from('book_interviews')
    .update({ summary, kb_synced: false })
    .eq('id', interviewId)

  // Sync key insights to knowledge_items
  const bookSource = `Böcker: ${title}${author ? ` av ${author}` : ''}`
  const allInsights = [
    ...summary.insights,
    ...summary.steal_this,
  ]
  if (allInsights.length > 0) {
    await supabase.from('knowledge_items').insert(
      allInsights.map((insight: string) => ({
        title: insight,
        content: null,
        source: bookSource,
        tags: ['böcker', title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-åäö]/g, '')],
        inbox: false,
        theme_id: null,
      }))
    )
    await supabase
      .from('book_interviews')
      .update({ kb_synced: true })
      .eq('id', interviewId)
  }

  return Response.json({ summary })
}

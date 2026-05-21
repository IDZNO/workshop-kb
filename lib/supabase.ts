import { createBrowserClient } from '@supabase/ssr'

export type Theme = {
  id: string
  name: string
  description: string | null
  sort_order: number
}

export type KnowledgeItem = {
  id: string
  title: string
  content: string | null
  theme_id: string | null
  source: string | null
  source_date: string | null
  tags: string[]
  inbox: boolean
  created_at: string
  updated_at: string
}

export type Book = {
  id: string
  title: string
  author: string | null
  status: 'read' | 'want_to_read' | 'want_to_buy'
  cover_url: string | null
  buy_url: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export type BookInterview = {
  id: string
  book_id: string
  messages: { role: 'user' | 'assistant'; content: string }[]
  summary: {
    insights: string[]
    work_connections: string[]
    steal_this: string[]
    open_questions: string[]
  } | null
  kb_synced: boolean
  created_at: string
}

export const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

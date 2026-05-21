import { createClient } from '@supabase/supabase-js'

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

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

import { createClient } from '@/lib/supabase/server'
import ImageBank from './ImageBank'

export type ImageItem = {
  id: string
  storage_path: string
  title: string | null
  tags: string[]
  category: 'workshop' | 'inspiration' | 'art'
  created_at: string
}

export default async function ImagesPage() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('images')
    .select('*')
    .order('created_at', { ascending: false })

  return <ImageBank initialImages={(data as ImageItem[]) ?? []} />
}

'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase, KnowledgeItem } from '@/lib/supabase'

const THEME_LABELS: Record<string, string> = {
  'leda-i-komplexitet': 'Leda i komplexitet',
  'leda-i-osakerhet': 'Leda i osäkerhet',
  'sjalvledarskap': 'Självledarskap',
  'foresight-imagination': 'Foresight & imagination',
  'kreativitet-innovation': 'Kreativitet & innovation',
}

export default function Home() {
  const [item, setItem] = useState<KnowledgeItem | null>(null)
  const [loading, setLoading] = useState(true)
  const [count, setCount] = useState(0)

  useEffect(() => {
    async function load() {
      const { count: total } = await supabase
        .from('knowledge_items')
        .select('*', { count: 'exact', head: true })
        .eq('inbox', false)

      setCount(total ?? 0)

      if (!total) { setLoading(false); return }

      // Deterministic daily pick: use date as seed
      const today = new Date().toISOString().slice(0, 10)
      const seed = today.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
      const offset = seed % total

      const { data } = await supabase
        .from('knowledge_items')
        .select('*')
        .eq('inbox', false)
        .range(offset, offset)
        .single()

      setItem(data)
      setLoading(false)
    }
    load()
  }, [])

  const today = new Date().toLocaleDateString('sv-SE', {
    weekday: 'long', day: 'numeric', month: 'long'
  })

  return (
    <div>
      <p className="text-sm text-stone-400 mb-8 capitalize">{today}</p>

      {loading && (
        <div className="text-stone-400 text-sm">Laddar...</div>
      )}

      {!loading && count === 0 && (
        <div className="bg-white border border-stone-200 rounded-xl p-10 text-center">
          <p className="text-stone-500 mb-4">Kunskapsbasen är tom ännu.</p>
          <Link href="/add" className="text-sm font-medium underline underline-offset-2">
            Lägg till ditt första material
          </Link>
        </div>
      )}

      {!loading && item && (
        <div>
          <p className="text-xs font-medium text-stone-400 uppercase tracking-widest mb-4">
            Dagens inspiration · {count} {count === 1 ? 'objekt' : 'objekt'} i basen
          </p>
          <div className="bg-white border border-stone-200 rounded-xl p-8 space-y-4">
            {item.theme_id && (
              <span className="inline-block text-xs bg-stone-100 text-stone-500 px-2.5 py-1 rounded-full">
                {THEME_LABELS[item.theme_id] ?? item.theme_id}
              </span>
            )}
            <h1 className="text-2xl font-semibold leading-snug">{item.title}</h1>
            {item.content && (
              <p className="text-stone-600 leading-relaxed whitespace-pre-wrap">{item.content}</p>
            )}
            {item.source && (
              <p className="text-xs text-stone-400">Källa: {item.source}</p>
            )}
            {item.tags.length > 0 && (
              <div className="flex gap-2 flex-wrap pt-2">
                {item.tags.map(t => (
                  <span key={t} className="text-xs bg-stone-50 border border-stone-200 px-2 py-0.5 rounded-full text-stone-500">
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="mt-4 flex gap-4">
            <Link href="/browse" className="text-sm text-stone-400 hover:text-stone-700 transition-colors">
              Bläddra allt →
            </Link>
            <Link href={`/add?edit=${item.id}`} className="text-sm text-stone-400 hover:text-stone-700 transition-colors">
              Redigera
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}

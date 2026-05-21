'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase, KnowledgeItem, Theme } from '@/lib/supabase'

export default function BrowsePage() {
  const [items, setItems] = useState<KnowledgeItem[]>([])
  const [themes, setThemes] = useState<Theme[]>([])
  const [search, setSearch] = useState('')
  const [activeTheme, setActiveTheme] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('themes').select('*').order('sort_order').then(({ data }) => {
      setThemes(data ?? [])
    })
  }, [])

  useEffect(() => {
    setLoading(true)
    let query = supabase
      .from('knowledge_items')
      .select('*')
      .eq('inbox', false)
      .order('created_at', { ascending: false })

    if (activeTheme) query = query.eq('theme_id', activeTheme)
    if (search) query = query.ilike('title', `%${search}%`)

    query.then(({ data }) => {
      setItems(data ?? [])
      setLoading(false)
    })
  }, [search, activeTheme])

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-xl font-semibold">Bläddra</h1>
        <Link href="/add" className="text-sm bg-stone-900 text-white px-4 py-2 rounded-lg hover:bg-stone-700 transition-colors">
          + Lägg till
        </Link>
      </div>

      <input
        type="search"
        placeholder="Sök..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="w-full mb-6 px-4 py-3 rounded-lg border border-stone-200 bg-white text-sm outline-none focus:border-stone-400 transition-colors"
      />

      <div className="flex gap-2 flex-wrap mb-8">
        <button
          onClick={() => setActiveTheme(null)}
          className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
            !activeTheme ? 'bg-stone-900 text-white border-stone-900' : 'border-stone-200 text-stone-500 hover:border-stone-400'
          }`}
        >
          Alla
        </button>
        {themes.map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTheme(t.id === activeTheme ? null : t.id)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
              activeTheme === t.id ? 'bg-stone-900 text-white border-stone-900' : 'border-stone-200 text-stone-500 hover:border-stone-400'
            }`}
          >
            {t.name}
          </button>
        ))}
      </div>

      {loading && <p className="text-stone-400 text-sm">Laddar...</p>}

      {!loading && items.length === 0 && (
        <p className="text-stone-400 text-sm">Inga objekt hittades.</p>
      )}

      <div className="space-y-3">
        {items.map(item => (
          <Link
            key={item.id}
            href={`/add?edit=${item.id}`}
            className="block bg-white border border-stone-200 rounded-xl p-5 hover:border-stone-300 transition-colors"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="font-medium leading-snug mb-1">{item.title}</p>
                {item.content && (
                  <p className="text-sm text-stone-400 line-clamp-2 leading-relaxed">{item.content}</p>
                )}
                {item.tags.length > 0 && (
                  <div className="flex gap-1.5 mt-2 flex-wrap">
                    {item.tags.map(t => (
                      <span key={t} className="text-xs text-stone-400 bg-stone-50 border border-stone-100 px-2 py-0.5 rounded-full">
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              {item.theme_id && (
                <span className="shrink-0 text-xs text-stone-400 bg-stone-50 border border-stone-100 px-2 py-0.5 rounded-full whitespace-nowrap">
                  {themes.find(t => t.id === item.theme_id)?.name ?? item.theme_id}
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

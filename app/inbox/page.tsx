'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase, KnowledgeItem, Theme } from '@/lib/supabase'

export default function InboxPage() {
  const [items, setItems] = useState<KnowledgeItem[]>([])
  const [themes, setThemes] = useState<Theme[]>([])
  const [loading, setLoading] = useState(true)

  async function load() {
    const [{ data: themeData }, { data: itemData }] = await Promise.all([
      supabase.from('themes').select('*').order('sort_order'),
      supabase.from('knowledge_items').select('*').eq('inbox', true).order('created_at', { ascending: false }),
    ])
    setThemes(themeData ?? [])
    setItems(itemData ?? [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function archive(id: string) {
    await supabase.from('knowledge_items').update({ inbox: false }).eq('id', id)
    setItems(prev => prev.filter(i => i.id !== id))
  }

  return (
    <div>
      <h1 className="text-xl font-semibold mb-2">Inkorg</h1>
      <p className="text-sm text-stone-400 mb-8">
        Material som väntar på att sorteras in i ett tema.
      </p>

      {loading && <p className="text-stone-400 text-sm">Laddar...</p>}

      {!loading && items.length === 0 && (
        <div className="text-center py-16 text-stone-400">
          <p className="text-4xl mb-4">✓</p>
          <p className="text-sm">Inkorgen är tom.</p>
        </div>
      )}

      <div className="space-y-3">
        {items.map(item => (
          <div key={item.id} className="bg-white border border-stone-200 rounded-xl p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="font-medium leading-snug mb-1">{item.title}</p>
                {item.content && (
                  <p className="text-sm text-stone-400 line-clamp-3 leading-relaxed">{item.content}</p>
                )}
              </div>
            </div>
            <div className="flex gap-4 mt-4 pt-4 border-t border-stone-100">
              <Link
                href={`/add?edit=${item.id}`}
                className="text-xs text-stone-500 hover:text-stone-800 transition-colors"
              >
                Redigera & sortera
              </Link>
              <button
                onClick={() => archive(item.id)}
                className="text-xs text-stone-500 hover:text-stone-800 transition-colors"
              >
                Markera klar (utan tema)
              </button>
            </div>
          </div>
        ))}
      </div>

      {!loading && items.length > 0 && (
        <p className="text-xs text-stone-400 mt-6 text-center">
          {items.length} {items.length === 1 ? 'objekt' : 'objekt'} i inkorgen
        </p>
      )}
    </div>
  )
}

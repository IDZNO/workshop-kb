'use client'
import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabase, Theme } from '@/lib/supabase'

function AddForm() {
  const router = useRouter()
  const params = useSearchParams()
  const editId = params.get('edit')

  const [themes, setThemes] = useState<Theme[]>([])
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [themeId, setThemeId] = useState('')
  const [source, setSource] = useState('')
  const [tags, setTags] = useState('')
  const [inbox, setInbox] = useState(false)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(!!editId)

  useEffect(() => {
    supabase.from('themes').select('*').order('sort_order').then(({ data }) => {
      setThemes(data ?? [])
    })
  }, [])

  useEffect(() => {
    if (!editId) return
    supabase.from('knowledge_items').select('*').eq('id', editId).single().then(({ data }) => {
      if (data) {
        setTitle(data.title)
        setContent(data.content ?? '')
        setThemeId(data.theme_id ?? '')
        setSource(data.source ?? '')
        setTags(data.tags.join(', '))
        setInbox(data.inbox)
      }
      setLoading(false)
    })
  }, [editId])

  async function save() {
    if (!title.trim()) return
    setSaving(true)

    const payload = {
      title: title.trim(),
      content: content.trim() || null,
      theme_id: themeId || null,
      source: source.trim() || null,
      tags: tags.split(',').map(t => t.trim()).filter(Boolean),
      inbox,
    }

    if (editId) {
      await supabase.from('knowledge_items').update(payload).eq('id', editId)
    } else {
      await supabase.from('knowledge_items').insert(payload)
    }

    router.push(inbox ? '/inbox' : '/browse')
  }

  async function remove() {
    if (!editId || !confirm('Ta bort detta objekt?')) return
    await supabase.from('knowledge_items').delete().eq('id', editId)
    router.push('/browse')
  }

  if (loading) return <p className="text-stone-400 text-sm">Laddar...</p>

  return (
    <div>
      <h1 className="text-xl font-semibold mb-8">{editId ? 'Redigera' : 'Lägg till material'}</h1>

      <div className="space-y-5">
        <div>
          <label className="block text-xs text-stone-500 mb-1.5">Titel *</label>
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Vad handlar det om?"
            className="w-full px-4 py-3 rounded-lg border border-stone-200 bg-white text-sm outline-none focus:border-stone-400 transition-colors"
          />
        </div>

        <div>
          <label className="block text-xs text-stone-500 mb-1.5">Innehåll</label>
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="Anteckningar, citat, övningsbeskrivning..."
            rows={6}
            className="w-full px-4 py-3 rounded-lg border border-stone-200 bg-white text-sm outline-none focus:border-stone-400 transition-colors resize-y"
          />
        </div>

        <div>
          <label className="block text-xs text-stone-500 mb-1.5">Tema</label>
          <select
            value={themeId}
            onChange={e => setThemeId(e.target.value)}
            className="w-full px-4 py-3 rounded-lg border border-stone-200 bg-white text-sm outline-none focus:border-stone-400 transition-colors"
          >
            <option value="">Inget tema</option>
            {themes.map(t => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs text-stone-500 mb-1.5">Källa</label>
          <input
            value={source}
            onChange={e => setSource(e.target.value)}
            placeholder="Bok, artikel, podcast, person..."
            className="w-full px-4 py-3 rounded-lg border border-stone-200 bg-white text-sm outline-none focus:border-stone-400 transition-colors"
          />
        </div>

        <div>
          <label className="block text-xs text-stone-500 mb-1.5">Taggar (kommaseparerade)</label>
          <input
            value={tags}
            onChange={e => setTags(e.target.value)}
            placeholder="övning, reflektion, grupp..."
            className="w-full px-4 py-3 rounded-lg border border-stone-200 bg-white text-sm outline-none focus:border-stone-400 transition-colors"
          />
        </div>

        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={inbox}
            onChange={e => setInbox(e.target.checked)}
            className="w-4 h-4 rounded"
          />
          <span className="text-sm text-stone-600">Lägg i inkorg (bearbeta senare)</span>
        </label>
      </div>

      <div className="flex items-center gap-3 mt-8">
        <button
          onClick={save}
          disabled={saving || !title.trim()}
          className="bg-stone-900 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-stone-700 transition-colors disabled:opacity-40"
        >
          {saving ? 'Sparar...' : editId ? 'Spara' : 'Lägg till'}
        </button>
        <button
          onClick={() => router.back()}
          className="text-sm text-stone-400 hover:text-stone-700 transition-colors"
        >
          Avbryt
        </button>
        {editId && (
          <button
            onClick={remove}
            className="ml-auto text-sm text-red-400 hover:text-red-600 transition-colors"
          >
            Ta bort
          </button>
        )}
      </div>
    </div>
  )
}

export default function AddPage() {
  return (
    <Suspense fallback={<p className="text-stone-400 text-sm">Laddar...</p>}>
      <AddForm />
    </Suspense>
  )
}

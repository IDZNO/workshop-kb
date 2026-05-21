'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase, Book } from '@/lib/supabase'

export default function NewBookPage() {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [status, setStatus] = useState<Book['status']>('want_to_read')
  const [notes, setNotes] = useState('')
  const [coverUrl, setCoverUrl] = useState('')
  const [buyUrl, setBuyUrl] = useState('')
  const [saving, setSaving] = useState(false)
  const [fetching, setFetching] = useState(false)
  const [fetchError, setFetchError] = useState('')

  async function fetchCover() {
    if (!title.trim() && !buyUrl.trim()) return
    setFetching(true)
    setFetchError('')
    try {
      const res = await fetch('/api/books/fetch-cover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim() || undefined,
          author: author.trim() || undefined,
          url: buyUrl.trim() || undefined,
        }),
      })
      const data = await res.json()
      if (data.error) {
        setFetchError(data.error)
      } else {
        if (data.cover) setCoverUrl(data.cover)
        if (data.author && !author) setAuthor(data.author)
      }
    } catch (e) {
      setFetchError(e instanceof Error ? e.message : 'Något gick fel')
    }
    setFetching(false)
  }

  async function save() {
    if (!title.trim()) return
    setSaving(true)
    const { data } = await supabase.from('books').insert({
      title: title.trim(),
      author: author.trim() || null,
      status,
      notes: notes.trim() || null,
      cover_url: coverUrl.trim() || null,
      buy_url: buyUrl.trim() || null,
    }).select('id').single()
    if (data) router.push(`/books/${data.id}`)
    else setSaving(false)
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <Link href="/books" className="text-sm text-stone-400 hover:text-stone-700 transition-colors">
          ← Bokhyllan
        </Link>
      </div>

      <h1 className="text-xl font-semibold mb-8">Lägg till bok</h1>

      <div className="space-y-5">
        <div>
          <label className="block text-xs text-stone-500 mb-1.5">Titel *</label>
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Bokens titel"
            autoFocus
            className="w-full px-4 py-3 rounded-lg border border-stone-200 bg-white text-sm outline-none focus:border-stone-400 transition-colors"
          />
        </div>

        <div>
          <label className="block text-xs text-stone-500 mb-1.5">Författare</label>
          <input
            value={author}
            onChange={e => setAuthor(e.target.value)}
            placeholder="Förnamn Efternamn"
            className="w-full px-4 py-3 rounded-lg border border-stone-200 bg-white text-sm outline-none focus:border-stone-400 transition-colors"
          />
        </div>

        <div>
          <label className="block text-xs text-stone-500 mb-1.5">Status</label>
          <div className="flex gap-2">
            {(['want_to_buy', 'want_to_read', 'read'] as Book['status'][]).map(s => {
              const labels = { want_to_buy: 'Vill köpa', want_to_read: 'Vill läsa', read: 'Läst' }
              return (
                <button
                  key={s}
                  onClick={() => setStatus(s)}
                  className={`text-sm px-4 py-2 rounded-lg border transition-colors ${
                    status === s
                      ? 'bg-stone-900 text-white border-stone-900'
                      : 'border-stone-200 text-stone-500 hover:border-stone-400'
                  }`}
                >
                  {labels[s]}
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs text-stone-500 mb-1.5">Omslag</label>
          <div className="flex gap-2">
            <input
              value={coverUrl}
              onChange={e => setCoverUrl(e.target.value)}
              placeholder="Bild-URL (eller hämta automatiskt →)"
              className="flex-1 px-4 py-3 rounded-lg border border-stone-200 bg-white text-sm outline-none focus:border-stone-400 transition-colors"
            />
            <button
              type="button"
              onClick={fetchCover}
              disabled={(!title.trim() && !buyUrl.trim()) || fetching}
              className="shrink-0 text-sm bg-stone-100 text-stone-700 border border-stone-200 px-4 py-3 rounded-lg hover:bg-stone-200 transition-colors disabled:opacity-40"
              title="Söker via Google Books om titel finns, annars via köp-länkens metadata"
            >
              {fetching ? 'Hämtar...' : 'Hämta omslag'}
            </button>
          </div>
          {fetchError && <p className="text-xs text-red-500 mt-2">{fetchError}</p>}
          {coverUrl && (
            <img
              src={coverUrl}
              alt="Förhandsvisning"
              className="mt-3 w-24 h-36 object-cover rounded border border-stone-200"
            />
          )}
        </div>

        <div>
          <label className="block text-xs text-stone-500 mb-1.5">Köp-länk</label>
          <input
            value={buyUrl}
            onChange={e => setBuyUrl(e.target.value)}
            placeholder="https://www.adlibris.com/..."
            className="w-full px-4 py-3 rounded-lg border border-stone-200 bg-white text-sm outline-none focus:border-stone-400 transition-colors"
          />
        </div>

        <div>
          <label className="block text-xs text-stone-500 mb-1.5">Egna tankar / varför den är intressant</label>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Vad lockar dig med boken? Vad hoppas du få ut av den?"
            rows={4}
            className="w-full px-4 py-3 rounded-lg border border-stone-200 bg-white text-sm outline-none focus:border-stone-400 transition-colors resize-y"
          />
        </div>
      </div>

      <div className="flex items-center gap-3 mt-8">
        <button
          onClick={save}
          disabled={saving || !title.trim()}
          className="bg-stone-900 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-stone-700 transition-colors disabled:opacity-40"
        >
          {saving ? 'Sparar...' : 'Lägg till'}
        </button>
        <Link href="/books" className="text-sm text-stone-400 hover:text-stone-700 transition-colors">
          Avbryt
        </Link>
      </div>
    </div>
  )
}

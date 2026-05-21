'use client'
import { useEffect, useRef, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase, Book, BookInterview } from '@/lib/supabase'

type Message = { role: 'user' | 'assistant'; content: string }

const STATUS_LABELS: Record<Book['status'], string> = {
  read: 'Läst',
  want_to_read: 'Vill läsa',
  want_to_buy: 'Vill köpa',
}

function ReportSection({ summary }: { summary: NonNullable<BookInterview['summary']> }) {
  return (
    <div className="mt-8 border border-emerald-200 bg-emerald-50 rounded-2xl p-6 space-y-6">
      <h2 className="font-semibold text-emerald-900">Bokrapport</h2>

      {summary.insights.length > 0 && (
        <div>
          <p className="text-xs font-medium text-emerald-700 uppercase tracking-wide mb-2">Nyckelinsikter</p>
          <ul className="space-y-2">
            {summary.insights.map((ins, i) => (
              <li key={i} className="text-sm text-emerald-900 flex gap-2">
                <span className="text-emerald-400 shrink-0">—</span>
                {ins}
              </li>
            ))}
          </ul>
        </div>
      )}

      {summary.work_connections.length > 0 && (
        <div>
          <p className="text-xs font-medium text-emerald-700 uppercase tracking-wide mb-2">Kopplingar till ditt arbete</p>
          <ul className="space-y-2">
            {summary.work_connections.map((c, i) => (
              <li key={i} className="text-sm text-emerald-900 flex gap-2">
                <span className="text-emerald-400 shrink-0">—</span>
                {c}
              </li>
            ))}
          </ul>
        </div>
      )}

      {summary.steal_this.length > 0 && (
        <div>
          <p className="text-xs font-medium text-emerald-700 uppercase tracking-wide mb-2">Steal this</p>
          <ul className="space-y-2">
            {summary.steal_this.map((s, i) => (
              <li key={i} className="text-sm text-emerald-900 flex gap-2">
                <span className="text-emerald-400 shrink-0">—</span>
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}

      {summary.open_questions.length > 0 && (
        <div>
          <p className="text-xs font-medium text-emerald-700 uppercase tracking-wide mb-2">Öppna frågor</p>
          <ul className="space-y-2">
            {summary.open_questions.map((q, i) => (
              <li key={i} className="text-sm text-emerald-900 flex gap-2">
                <span className="text-emerald-400 shrink-0">—</span>
                {q}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export default function BookPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()

  const [book, setBook] = useState<Book | null>(null)
  const [interview, setInterview] = useState<BookInterview | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const [streamingText, setStreamingText] = useState('')
  const [summarizing, setSummarizing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [editNotes, setEditNotes] = useState('')
  const [editStatus, setEditStatus] = useState<Book['status']>('want_to_read')
  const [editCoverUrl, setEditCoverUrl] = useState('')
  const [editBuyUrl, setEditBuyUrl] = useState('')
  const [fetchingCover, setFetchingCover] = useState(false)
  const [fetchError, setFetchError] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  async function fetchCover() {
    if (!book) return
    setFetchingCover(true)
    setFetchError('')
    try {
      const res = await fetch('/api/books/fetch-cover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: book.title,
          author: book.author ?? undefined,
          url: editBuyUrl.trim() || undefined,
        }),
      })
      const data = await res.json()
      if (data.error) setFetchError(data.error)
      else if (data.cover) setEditCoverUrl(data.cover)
    } catch (e) {
      setFetchError(e instanceof Error ? e.message : 'Något gick fel')
    }
    setFetchingCover(false)
  }

  useEffect(() => {
    Promise.all([
      supabase.from('books').select('*').eq('id', id).single(),
      supabase.from('book_interviews').select('*').eq('book_id', id).order('created_at', { ascending: false }).limit(1).maybeSingle(),
    ]).then(([{ data: b }, { data: iv }]) => {
      if (!b) { router.push('/books'); return }
      setBook(b)
      setEditNotes(b.notes ?? '')
      setEditStatus(b.status)
      setEditCoverUrl(b.cover_url ?? '')
      setEditBuyUrl(b.buy_url ?? '')
      if (iv) {
        setInterview(iv as BookInterview)
        setMessages(iv.messages as Message[])
      }
      setLoading(false)
    })
  }, [id, router])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, streamingText])

  async function saveMessages(newMessages: Message[]) {
    if (!interview) {
      const { data } = await supabase
        .from('book_interviews')
        .insert({ book_id: id, messages: newMessages })
        .select('*')
        .single()
      if (data) setInterview(data as BookInterview)
    } else {
      await supabase
        .from('book_interviews')
        .update({ messages: newMessages })
        .eq('id', interview.id)
    }
    setMessages(newMessages)
  }

  async function startInterview() {
    setStreaming(true)
    setStreamingText('')
    const res = await fetch(`/api/books/${id}/interview`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [], book: { title: book!.title, author: book!.author } }),
    })
    if (!res.body) { setStreaming(false); return }
    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let full = ''
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      full += decoder.decode(value, { stream: true })
      setStreamingText(full)
    }
    setStreaming(false)
    setStreamingText('')
    await saveMessages([{ role: 'assistant', content: full }])
  }

  async function sendMessage() {
    if (!input.trim() || streaming) return
    const userMsg: Message = { role: 'user', content: input.trim() }
    const nextMessages = [...messages, userMsg]
    setMessages(nextMessages)
    setInput('')
    setStreaming(true)
    setStreamingText('')

    const res = await fetch(`/api/books/${id}/interview`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: nextMessages, book: { title: book!.title, author: book!.author } }),
    })
    if (!res.body) { setStreaming(false); return }
    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let full = ''
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      full += decoder.decode(value, { stream: true })
      setStreamingText(full)
    }
    setStreaming(false)
    setStreamingText('')
    const withReply = [...nextMessages, { role: 'assistant' as const, content: full }]
    await saveMessages(withReply)
  }

  async function generateReport() {
    if (!interview || summarizing) return
    setSummarizing(true)
    const res = await fetch(`/api/books/${id}/summarize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        interviewId: interview.id,
        messages,
        book: { title: book!.title, author: book!.author },
      }),
    })
    const { summary } = await res.json()
    setInterview(prev => prev ? { ...prev, summary } : prev)
    setSummarizing(false)
  }

  async function saveEdit() {
    if (!book) return
    const patch = {
      notes: editNotes || null,
      status: editStatus,
      cover_url: editCoverUrl.trim() || null,
      buy_url: editBuyUrl.trim() || null,
      updated_at: new Date().toISOString(),
    }
    await supabase.from('books').update(patch).eq('id', id)
    setBook(prev => prev ? { ...prev, ...patch } : prev)
    setEditing(false)
  }

  async function deleteBook() {
    if (!confirm('Ta bort boken och all intervjudata?')) return
    await supabase.from('books').delete().eq('id', id)
    router.push('/books')
  }

  if (loading || !book) return <p className="text-stone-400 text-sm">Laddar...</p>

  const assistantMessageCount = messages.filter(m => m.role === 'assistant').length
  const canSummarize = assistantMessageCount >= 2 && !interview?.summary

  return (
    <div>
      <Link href="/books" className="text-sm text-stone-400 hover:text-stone-700 transition-colors">
        ← Bokhyllan
      </Link>

      {/* Book header */}
      <div className="mt-6 mb-8">
        <div className="flex items-start gap-5">
          {book.cover_url && (
            <img
              src={book.cover_url}
              alt={book.title}
              className="w-24 h-36 object-cover rounded shrink-0 border border-stone-200"
            />
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold leading-tight">{book.title}</h1>
                {book.author && <p className="text-stone-400 mt-1">{book.author}</p>}
              </div>
              <span className={`shrink-0 text-xs px-3 py-1 rounded-full border mt-1 ${
                book.status === 'read'
                  ? 'bg-stone-900 text-white border-stone-900'
                  : 'border-stone-200 text-stone-500'
              }`}>
                {STATUS_LABELS[book.status]}
              </span>
            </div>
            {book.buy_url && (
              <a
                href={book.buy_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-3 text-sm text-stone-600 hover:text-stone-900 underline underline-offset-4 decoration-stone-300"
              >
                Till butik →
              </a>
            )}
          </div>
        </div>

        {!editing ? (
          <div className="mt-5">
            {book.notes && (
              <p className="text-sm text-stone-600 leading-relaxed whitespace-pre-wrap">{book.notes}</p>
            )}
            <button
              onClick={() => setEditing(true)}
              className="mt-3 text-xs text-stone-400 hover:text-stone-700 transition-colors"
            >
              Redigera bok
            </button>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div>
              <label className="block text-xs text-stone-500 mb-1.5">Status</label>
              <div className="flex gap-2">
                {(['want_to_buy', 'want_to_read', 'read'] as Book['status'][]).map(s => {
                  const labels = { want_to_buy: 'Vill köpa', want_to_read: 'Vill läsa', read: 'Läst' }
                  return (
                    <button
                      key={s}
                      onClick={() => setEditStatus(s)}
                      className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                        editStatus === s ? 'bg-stone-900 text-white border-stone-900' : 'border-stone-200 text-stone-400 hover:border-stone-400'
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
                  value={editCoverUrl}
                  onChange={e => setEditCoverUrl(e.target.value)}
                  placeholder="Bild-URL (eller hämta automatiskt →)"
                  className="flex-1 px-4 py-3 rounded-lg border border-stone-200 bg-white text-sm outline-none focus:border-stone-400 transition-colors"
                />
                <button
                  type="button"
                  onClick={fetchCover}
                  disabled={fetchingCover}
                  className="shrink-0 text-sm bg-stone-100 text-stone-700 border border-stone-200 px-4 py-3 rounded-lg hover:bg-stone-200 transition-colors disabled:opacity-40"
                >
                  {fetchingCover ? 'Hämtar...' : 'Hämta omslag'}
                </button>
              </div>
              {fetchError && <p className="text-xs text-red-500 mt-2">{fetchError}</p>}
            </div>

            <div>
              <label className="block text-xs text-stone-500 mb-1.5">Köp-länk</label>
              <input
                value={editBuyUrl}
                onChange={e => setEditBuyUrl(e.target.value)}
                placeholder="https://www.adlibris.com/..."
                className="w-full px-4 py-3 rounded-lg border border-stone-200 bg-white text-sm outline-none focus:border-stone-400 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs text-stone-500 mb-1.5">Egna tankar</label>
              <textarea
                value={editNotes}
                onChange={e => setEditNotes(e.target.value)}
                placeholder="Egna tankar om boken..."
                rows={4}
                className="w-full px-4 py-3 rounded-lg border border-stone-200 bg-white text-sm outline-none focus:border-stone-400 transition-colors resize-y"
              />
            </div>

            <div className="flex gap-3 items-center">
              <button
                onClick={saveEdit}
                className="text-sm bg-stone-900 text-white px-4 py-2 rounded-lg hover:bg-stone-700 transition-colors"
              >
                Spara
              </button>
              <button
                onClick={() => {
                  setEditing(false)
                  setEditNotes(book.notes ?? '')
                  setEditStatus(book.status)
                  setEditCoverUrl(book.cover_url ?? '')
                  setEditBuyUrl(book.buy_url ?? '')
                }}
                className="text-sm text-stone-400 hover:text-stone-700 transition-colors"
              >
                Avbryt
              </button>
              <button
                onClick={deleteBook}
                className="ml-auto text-sm text-red-400 hover:text-red-600 transition-colors"
              >
                Ta bort bok
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Report (if exists) */}
      {interview?.summary && <ReportSection summary={interview.summary} />}

      {/* Interview section — only for read books */}
      {book.status === 'read' && (
        <div className="mt-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-medium text-stone-500 uppercase tracking-wide">Intervju</h2>
            {canSummarize && (
              <button
                onClick={generateReport}
                disabled={summarizing}
                className="text-sm bg-emerald-600 text-white px-4 py-1.5 rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-40"
              >
                {summarizing ? 'Genererar rapport...' : 'Generera bokrapport'}
              </button>
            )}
          </div>

          {messages.length === 0 && !streaming ? (
            <div className="border border-dashed border-stone-200 rounded-xl p-8 text-center">
              <p className="text-sm text-stone-400 mb-4">
                Reportern intervjuar dig om boken och fångar dina insikter.
              </p>
              <button
                onClick={startInterview}
                className="text-sm bg-stone-900 text-white px-5 py-2.5 rounded-lg hover:bg-stone-700 transition-colors"
              >
                Starta intervju
              </button>
            </div>
          ) : (
            <div>
              {/* Messages */}
              <div className="space-y-4 mb-6">
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-stone-900 text-white'
                          : 'bg-white border border-stone-200 text-stone-800'
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}

                {/* Streaming in progress */}
                {(streaming || streamingText) && (
                  <div className="flex justify-start">
                    <div className="max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed bg-white border border-stone-200 text-stone-800">
                      {streamingText || (
                        <span className="flex gap-1 items-center h-5">
                          <span className="w-1.5 h-1.5 bg-stone-300 rounded-full animate-bounce [animation-delay:0ms]" />
                          <span className="w-1.5 h-1.5 bg-stone-300 rounded-full animate-bounce [animation-delay:150ms]" />
                          <span className="w-1.5 h-1.5 bg-stone-300 rounded-full animate-bounce [animation-delay:300ms]" />
                        </span>
                      )}
                    </div>
                  </div>
                )}
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              {!interview?.summary && (
                <div className="flex gap-3 items-end">
                  <textarea
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault()
                        sendMessage()
                      }
                    }}
                    placeholder="Svara reportern... (Enter för att skicka)"
                    rows={2}
                    disabled={streaming}
                    className="flex-1 px-4 py-3 rounded-xl border border-stone-200 bg-white text-sm outline-none focus:border-stone-400 transition-colors resize-none disabled:opacity-50"
                  />
                  <button
                    onClick={sendMessage}
                    disabled={streaming || !input.trim()}
                    className="shrink-0 bg-stone-900 text-white px-4 py-3 rounded-xl text-sm font-medium hover:bg-stone-700 transition-colors disabled:opacity-40"
                  >
                    Skicka
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

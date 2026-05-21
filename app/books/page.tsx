'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase, Book } from '@/lib/supabase'

const STATUS_LABELS: Record<Book['status'], string> = {
  read: 'Läst',
  want_to_read: 'Vill läsa',
  want_to_buy: 'Vill köpa',
}

const SECTIONS: Book['status'][] = ['read', 'want_to_read', 'want_to_buy']

function BookCard({ book }: { book: Book }) {
  return (
    <div className="bg-white border border-stone-200 rounded-xl hover:border-stone-300 transition-colors overflow-hidden">
      <Link href={`/books/${book.id}`} className="flex gap-4 p-4">
        {book.cover_url ? (
          <img
            src={book.cover_url}
            alt={book.title}
            className="w-16 h-24 object-cover rounded shrink-0 bg-stone-100"
          />
        ) : (
          <div className="w-16 h-24 rounded bg-stone-100 shrink-0 flex items-center justify-center">
            <span className="text-stone-300 text-xs">Ingen bild</span>
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="font-medium text-sm leading-snug">{book.title}</p>
          {book.author && (
            <p className="text-xs text-stone-400 mt-0.5">{book.author}</p>
          )}
        </div>
      </Link>
      {book.status === 'want_to_buy' && book.buy_url && (
        <a
          href={book.buy_url}
          target="_blank"
          rel="noopener noreferrer"
          className="block border-t border-stone-100 px-4 py-2 text-xs text-stone-500 hover:text-stone-900 hover:bg-stone-50 transition-colors"
        >
          Till butik →
        </a>
      )}
    </div>
  )
}

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [interviewedIds, setInterviewedIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    Promise.all([
      supabase.from('books').select('*').order('created_at', { ascending: false }),
      supabase.from('book_interviews').select('book_id').not('summary', 'is', null),
    ]).then(([{ data: booksData }, { data: interviewData }]) => {
      setBooks(booksData ?? [])
      setInterviewedIds(new Set((interviewData ?? []).map(r => r.book_id)))
      setLoading(false)
    })
  }, [])

  const byStatus = (status: Book['status']) => books.filter(b => b.status === status)

  if (loading) return <p className="text-stone-400 text-sm">Laddar...</p>

  return (
    <div>
      <div className="flex items-center justify-between mb-10">
        <h1 className="text-xl font-semibold">Bokhyllan</h1>
        <Link
          href="/books/new"
          className="text-sm bg-stone-900 text-white px-4 py-2 rounded-lg hover:bg-stone-700 transition-colors"
        >
          + Lägg till bok
        </Link>
      </div>

      <div className="space-y-12">
        {SECTIONS.map(status => {
          const section = byStatus(status)
          return (
            <div key={status}>
              <div className="flex items-center gap-3 mb-4">
                <h2 className="text-sm font-medium text-stone-500 uppercase tracking-wide">
                  {STATUS_LABELS[status]}
                </h2>
                <span className="text-xs text-stone-300">{section.length}</span>
              </div>

              {section.length === 0 ? (
                <p className="text-sm text-stone-300 italic">Inga böcker här än.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {section.map(book => (
                    <div key={book.id} className="relative">
                      <BookCard book={book} />
                      {status === 'read' && interviewedIds.has(book.id) && (
                        <span className="absolute top-3 right-3 text-xs bg-emerald-50 text-emerald-600 border border-emerald-200 px-2 py-0.5 rounded-full">
                          Rapport klar
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

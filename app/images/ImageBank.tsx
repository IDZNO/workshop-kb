'use client'

import { useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import type { ImageItem } from './page'

const CATEGORIES = [
  { value: 'all', label: 'Alla' },
  { value: 'inspiration', label: 'Inspiration' },
  { value: 'workshop', label: 'Workshop' },
  { value: 'art', label: 'Konst' },
] as const

const CATEGORY_LABELS: Record<string, string> = {
  inspiration: 'Inspiration',
  workshop: 'Workshop',
  art: 'Konst',
}

function imageUrl(path: string) {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/images/${path}`
}

export default function ImageBank({ initialImages }: { initialImages: ImageItem[] }) {
  const [images, setImages] = useState<ImageItem[]>(initialImages)
  const [filter, setFilter] = useState<'all' | 'workshop' | 'inspiration' | 'art'>('all')
  const [uploading, setUploading] = useState(false)
  const [showUpload, setShowUpload] = useState(false)
  const [lightbox, setLightbox] = useState<ImageItem | null>(null)

  // Upload form state
  const [uploadFile, setUploadFile] = useState<File | null>(null)
  const [uploadTitle, setUploadTitle] = useState('')
  const [uploadCategory, setUploadCategory] = useState<'workshop' | 'inspiration' | 'art'>('inspiration')
  const [uploadTags, setUploadTags] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const filtered = filter === 'all' ? images : images.filter(img => img.category === filter)

  async function handleUpload() {
    if (!uploadFile) return
    setUploading(true)

    const ext = uploadFile.name.split('.').pop()
    const path = `${Date.now()}-${crypto.randomUUID()}.${ext}`

    const { error: storageError } = await supabase.storage
      .from('images')
      .upload(path, uploadFile)

    if (storageError) {
      alert('Uppladdningen misslyckades.')
      setUploading(false)
      return
    }

    const tags = uploadTags
      .split(',')
      .map(t => t.trim())
      .filter(Boolean)

    const { data, error: dbError } = await supabase
      .from('images')
      .insert({
        storage_path: path,
        title: uploadTitle || null,
        tags,
        category: uploadCategory,
      })
      .select()
      .single()

    if (dbError) {
      alert('Kunde inte spara bilden i databasen.')
      setUploading(false)
      return
    }

    setImages(prev => [data as ImageItem, ...prev])
    setShowUpload(false)
    setUploadFile(null)
    setUploadTitle('')
    setUploadTags('')
    setUploadCategory('inspiration')
    setUploading(false)
  }

  async function handleDelete(img: ImageItem) {
    if (!confirm('Ta bort bilden?')) return

    await supabase.storage.from('images').remove([img.storage_path])
    await supabase.from('images').delete().eq('id', img.id)

    setImages(prev => prev.filter(i => i.id !== img.id))
    if (lightbox?.id === img.id) setLightbox(null)
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900">Bildbank</h1>
          <p className="text-sm text-stone-400 mt-0.5">{images.length} bilder</p>
        </div>
        <button
          onClick={() => setShowUpload(true)}
          className="rounded-lg bg-stone-900 text-white text-sm font-medium px-4 py-2 hover:bg-stone-700 transition-colors"
        >
          + Ladda upp
        </button>
      </div>

      {/* Category filter */}
      <div className="flex gap-1 mb-6">
        {CATEGORIES.map(cat => (
          <button
            key={cat.value}
            onClick={() => setFilter(cat.value as typeof filter)}
            className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
              filter === cat.value
                ? 'bg-stone-900 text-white'
                : 'text-stone-500 hover:text-stone-900 hover:bg-stone-100'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <div className="bg-white border border-stone-200 rounded-xl p-16 text-center">
          <p className="text-stone-400 text-sm">Inga bilder ännu.</p>
          <button
            onClick={() => setShowUpload(true)}
            className="mt-3 text-sm font-medium underline underline-offset-2 text-stone-500 hover:text-stone-900"
          >
            Ladda upp din första bild
          </button>
        </div>
      )}

      {/* Image grid */}
      {filtered.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {filtered.map(img => (
            <button
              key={img.id}
              onClick={() => setLightbox(img)}
              className="group relative aspect-square rounded-xl overflow-hidden bg-stone-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl(img.storage_path)}
                alt={img.title ?? ''}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-stone-900/0 group-hover:bg-stone-900/40 transition-colors duration-200" />
              <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-200">
                {img.title && (
                  <p className="text-white text-xs font-medium truncate">{img.title}</p>
                )}
                <span className="text-white/70 text-xs">
                  {CATEGORY_LABELS[img.category]}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-stone-900/90 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="bg-white rounded-2xl overflow-hidden max-w-3xl w-full max-h-[90vh] flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            <div className="relative overflow-auto max-h-[60vh]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl(lightbox.storage_path)}
                alt={lightbox.title ?? ''}
                className="w-full object-contain"
              />
            </div>
            <div className="p-5 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  {lightbox.title && (
                    <h2 className="font-semibold text-stone-900">{lightbox.title}</h2>
                  )}
                  <span className="text-xs text-stone-400">
                    {CATEGORY_LABELS[lightbox.category]}
                  </span>
                </div>
                <button
                  onClick={() => handleDelete(lightbox)}
                  className="text-xs text-red-400 hover:text-red-600 transition-colors shrink-0"
                >
                  Ta bort
                </button>
              </div>
              {lightbox.tags.length > 0 && (
                <div className="flex gap-2 flex-wrap">
                  {lightbox.tags.map(t => (
                    <span key={t} className="text-xs bg-stone-100 text-stone-500 px-2 py-0.5 rounded-full">
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Upload panel */}
      {showUpload && (
        <div
          className="fixed inset-0 z-50 bg-stone-900/60 flex items-end sm:items-center justify-center p-4"
          onClick={() => !uploading && setShowUpload(false)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-md p-6 space-y-5"
            onClick={e => e.stopPropagation()}
          >
            <h2 className="font-semibold text-stone-900">Ladda upp bild</h2>

            {/* File picker */}
            <div
              className="border-2 border-dashed border-stone-200 rounded-xl p-8 text-center cursor-pointer hover:border-stone-400 transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              {uploadFile ? (
                <p className="text-sm text-stone-700">{uploadFile.name}</p>
              ) : (
                <p className="text-sm text-stone-400">Klicka för att välja bild</p>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={e => setUploadFile(e.target.files?.[0] ?? null)}
              />
            </div>

            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">
                Titel <span className="text-stone-400 font-normal">(valfri)</span>
              </label>
              <input
                type="text"
                value={uploadTitle}
                onChange={e => setUploadTitle(e.target.value)}
                className="w-full rounded-lg border border-stone-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-stone-400"
                placeholder="Beskriv bilden..."
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-2">Kategori</label>
              <div className="flex gap-2">
                {(['inspiration', 'workshop', 'art'] as const).map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setUploadCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                      uploadCategory === cat
                        ? 'bg-stone-900 text-white'
                        : 'border border-stone-200 text-stone-600 hover:border-stone-400'
                    }`}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </div>
            </div>

            {/* Tags */}
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">
                Taggar <span className="text-stone-400 font-normal">(kommaseparerade)</span>
              </label>
              <input
                type="text"
                value={uploadTags}
                onChange={e => setUploadTags(e.target.value)}
                className="w-full rounded-lg border border-stone-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-stone-400"
                placeholder="ledarskap, reflektion..."
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-1">
              <button
                onClick={() => setShowUpload(false)}
                disabled={uploading}
                className="flex-1 rounded-lg border border-stone-200 text-stone-600 text-sm py-2.5 hover:bg-stone-50 transition-colors disabled:opacity-50"
              >
                Avbryt
              </button>
              <button
                onClick={handleUpload}
                disabled={!uploadFile || uploading}
                className="flex-1 rounded-lg bg-stone-900 text-white text-sm font-medium py-2.5 hover:bg-stone-700 transition-colors disabled:opacity-40"
              >
                {uploading ? 'Laddar upp...' : 'Ladda upp'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

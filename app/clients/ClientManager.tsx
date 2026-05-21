'use client'

import { useState } from 'react'
import { createClientAction, deleteClientAction } from './actions'
import type { Client } from './page'

function slugify(name: string) {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export default function ClientManager({ initialClients }: { initialClients: Client[] }) {
  const [clients, setClients] = useState<Client[]>(initialClients)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [password, setPassword] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')

  function handleNameChange(val: string) {
    setName(val)
    setSlug(slugify(val))
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSaving(true)

    const fd = new FormData()
    fd.append('name', name)
    fd.append('slug', slug)
    fd.append('password', password)
    fd.append('description', description)

    try {
      await createClientAction(fd)
      // Optimistic update — refetch by reloading
      window.location.reload()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Något gick fel')
      setSaving(false)
    }
  }

  async function handleDelete(client: Client) {
    if (!confirm(`Ta bort ${client.name}? Kundportalen slutar fungera.`)) return
    await deleteClientAction(client.id)
    setClients(prev => prev.filter(c => c.id !== client.id))
  }


  return (
    <div className="space-y-6">
      {/* Client list */}
      {clients.length === 0 && !showForm && (
        <div className="bg-white border border-stone-200 rounded-xl p-12 text-center">
          <p className="text-stone-400 text-sm mb-4">Inga kunder ännu.</p>
          <button
            onClick={() => setShowForm(true)}
            className="text-sm font-medium underline underline-offset-2 text-stone-500 hover:text-stone-900"
          >
            Skapa din första kund
          </button>
        </div>
      )}

      {clients.map(client => (
        <div key={client.id} className="bg-white border border-stone-200 rounded-xl p-5 flex items-start justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <p className="font-medium text-stone-900">{client.name}</p>
            {client.description && (
              <p className="text-sm text-stone-400 truncate">{client.description}</p>
            )}
            <p className="text-xs font-mono text-stone-400 bg-stone-50 px-2 py-0.5 rounded inline-block">
              /c/{client.slug}
            </p>
          </div>
          <div className="flex gap-3 shrink-0">
            <a
              href={`/c/${client.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-stone-400 hover:text-stone-700 transition-colors"
            >
              Öppna →
            </a>
            <button
              onClick={() => handleDelete(client)}
              className="text-sm text-red-400 hover:text-red-600 transition-colors"
            >
              Ta bort
            </button>
          </div>
        </div>
      ))}

      {/* Add button */}
      {!showForm && clients.length > 0 && (
        <button
          onClick={() => setShowForm(true)}
          className="rounded-lg bg-stone-900 text-white text-sm font-medium px-4 py-2 hover:bg-stone-700 transition-colors"
        >
          + Ny kund
        </button>
      )}

      {/* Create form */}
      {showForm && (
        <form onSubmit={handleCreate} className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
          <h2 className="font-semibold text-stone-900">Ny kund</h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Namn</label>
              <input
                required
                type="text"
                value={name}
                onChange={e => handleNameChange(e.target.value)}
                placeholder="Acme AB"
                className="w-full rounded-lg border border-stone-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-stone-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">
                Slug <span className="text-stone-400 font-normal">(URL)</span>
              </label>
              <input
                required
                type="text"
                value={slug}
                onChange={e => setSlug(e.target.value)}
                placeholder="acme-ab"
                pattern="[a-z0-9-]+"
                className="w-full rounded-lg border border-stone-200 px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-stone-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Lösenord för kunden</label>
            <input
              required
              type="text"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Välj ett lösenord..."
              className="w-full rounded-lg border border-stone-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-stone-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">
              Beskrivning <span className="text-stone-400 font-normal">(visas för kunden)</span>
            </label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Välkommen till din portal..."
              rows={2}
              className="w-full rounded-lg border border-stone-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-stone-400 resize-none"
            />
          </div>

          {slug && (
            <p className="text-xs text-stone-400">
              Portal-URL: <span className="font-mono">/c/{slug}</span>
            </p>
          )}

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={() => { setShowForm(false); setName(''); setSlug(''); setPassword(''); setDescription('') }}
              className="flex-1 rounded-lg border border-stone-200 text-stone-600 text-sm py-2.5 hover:bg-stone-50 transition-colors"
            >
              Avbryt
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-lg bg-stone-900 text-white text-sm font-medium py-2.5 hover:bg-stone-700 transition-colors disabled:opacity-50"
            >
              {saving ? 'Skapar...' : 'Skapa kund'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}

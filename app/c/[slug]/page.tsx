import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'

export default async function ClientPortalPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const supabase = await createClient()

  const { data } = await supabase.rpc('get_client_info', { p_slug: slug })
  const client = data?.[0]

  if (!client) notFound()

  return (
    <div className="max-w-2xl mx-auto px-6 py-16">
      <div className="mb-12">
        <p className="text-xs font-medium text-stone-400 uppercase tracking-widest mb-3">
          Do Purpose Design
        </p>
        <h1 className="text-3xl font-semibold text-stone-900">{client.name}</h1>
        {client.description && (
          <p className="text-stone-500 mt-3 leading-relaxed">{client.description}</p>
        )}
      </div>

      <div className="bg-white border border-stone-200 rounded-xl p-8 text-center">
        <p className="text-stone-400 text-sm">
          Presentationer och material kommer att visas här.
        </p>
      </div>
    </div>
  )
}

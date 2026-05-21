import { createClient } from '@/lib/supabase/server'
import ClientManager from './ClientManager'

export type Client = {
  id: string
  slug: string
  name: string
  description: string | null
  created_at: string
}

export default async function ClientsPage() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('clients')
    .select('id, slug, name, description, created_at')
    .order('created_at', { ascending: false })

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900">Kunder</h1>
          <p className="text-sm text-stone-400 mt-0.5">Hantera kundportaler</p>
        </div>
      </div>
      <ClientManager initialClients={(data as Client[]) ?? []} />
    </div>
  )
}

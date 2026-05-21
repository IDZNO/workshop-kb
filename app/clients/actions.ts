'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function createClientAction(formData: FormData) {
  const supabase = await createClient()

  const name = formData.get('name') as string
  const slug = formData.get('slug') as string
  const password = formData.get('password') as string
  const description = formData.get('description') as string

  const { data: hash, error: hashError } = await supabase.rpc('hash_client_password', {
    p_password: password,
  })

  if (hashError) throw new Error('Kunde inte hasha lösenordet')

  const { error } = await supabase.from('clients').insert({
    name,
    slug,
    description: description || null,
    password_hash: hash,
  })

  if (error) throw new Error(error.message)

  revalidatePath('/clients')
}

export async function deleteClientAction(id: string) {
  const supabase = await createClient()
  await supabase.from('clients').delete().eq('id', id)
  revalidatePath('/clients')
}

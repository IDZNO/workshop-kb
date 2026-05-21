'use server'

import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { makeCookieToken } from '@/lib/cookie'

export async function loginClient(formData: FormData) {
  const slug = formData.get('slug') as string
  const password = formData.get('password') as string

  const supabase = await createClient()

  const { data: isValid, error } = await supabase.rpc('verify_client_password', {
    p_slug: slug,
    p_password: password,
  })

  if (error || !isValid) {
    redirect(`/c/${slug}/login?error=1`)
  }

  const token = await makeCookieToken(slug)
  const cookieStore = await cookies()

  cookieStore.set(`client_auth_${slug}`, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30,
    path: `/c/${slug}`,
  })

  redirect(`/c/${slug}`)
}

import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { makeCookieToken } from '@/lib/cookie'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data } = await supabase.auth.getClaims()
  const user = data?.claims
  const pathname = request.nextUrl.pathname

  // Always allow: Ida's login + auth callbacks
  if (pathname.startsWith('/login') || pathname.startsWith('/auth/')) {
    return supabaseResponse
  }

  // Client portal routes
  if (pathname.startsWith('/c/')) {
    const parts = pathname.split('/')
    const slug = parts[2]

    // Client login page is always accessible
    if (!slug || parts[3] === 'login') return supabaseResponse

    // Check client session cookie
    const cookieVal = request.cookies.get(`client_auth_${slug}`)?.value
    const expectedVal = await makeCookieToken(slug)

    if (cookieVal !== expectedVal) {
      const url = request.nextUrl.clone()
      url.pathname = `/c/${slug}/login`
      return NextResponse.redirect(url)
    }

    return supabaseResponse
  }

  // All other routes require Supabase auth (Ida's workspace)
  if (!user) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

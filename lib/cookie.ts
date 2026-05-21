export async function makeCookieToken(slug: string): Promise<string> {
  const data = new TextEncoder().encode(`${slug}:${process.env.COOKIE_SECRET!}`)
  const hash = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(hash))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
}

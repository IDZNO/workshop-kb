import type { NextRequest } from 'next/server'

async function fromUrl(url: string) {
  const res = await fetch(url, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
      'Accept-Language': 'sv-SE,sv;q=0.9,en;q=0.8',
    },
  })
  if (!res.ok) throw new Error(`Sidan svarade ${res.status}`)
  const html = await res.text()
  const pick = (re: RegExp) => html.match(re)?.[1]?.trim()
  return {
    cover:
      pick(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)/i) ??
      pick(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i) ??
      pick(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)/i),
    title:
      pick(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)/i) ??
      pick(/<title>([^<]+)<\/title>/i),
  }
}

async function fromTitle(title: string, author?: string) {
  const parts = [`intitle:${encodeURIComponent(title)}`]
  if (author?.trim()) parts.push(`inauthor:${encodeURIComponent(author.trim())}`)
  const query = parts.join('+')
  const url = `https://www.googleapis.com/books/v1/volumes?q=${query}&maxResults=5&printType=books`

  const res = await fetch(url)
  if (!res.ok) throw new Error(`Google Books svarade ${res.status}`)
  const data = await res.json()
  if (!data.items || data.items.length === 0) {
    throw new Error('Hittade ingen bok med den titeln')
  }

  // Prefer first item that has a cover image
  const match =
    data.items.find((it: { volumeInfo?: { imageLinks?: { thumbnail?: string } } }) =>
      it.volumeInfo?.imageLinks?.thumbnail
    ) ?? data.items[0]
  const info = match.volumeInfo ?? {}

  // Clean up Google's cover URL: https + remove curl edge + boost zoom
  let cover: string | undefined = info.imageLinks?.thumbnail ?? info.imageLinks?.smallThumbnail
  if (cover) {
    cover = cover.replace(/^http:\/\//, 'https://').replace(/&edge=curl/g, '')
  }

  return {
    cover,
    title: info.title as string | undefined,
    author: Array.isArray(info.authors) ? info.authors.join(', ') : undefined,
  }
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { url, title, author } = body as {
    url?: string
    title?: string
    author?: string
  }

  try {
    if (title?.trim()) {
      const result = await fromTitle(title, author)
      return Response.json({ ...result, source: 'google-books' })
    }
    if (url?.trim()) {
      const result = await fromUrl(url)
      return Response.json({ ...result, source: 'url' })
    }
    return Response.json({ error: 'Ange titel eller länk' }, { status: 400 })
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : 'Kunde inte hämta omslaget' },
      { status: 500 }
    )
  }
}

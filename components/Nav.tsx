'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
  { href: '/', label: 'Idag' },
  { href: '/browse', label: 'Bläddra' },
  { href: '/add', label: '+ Lägg till' },
  { href: '/inbox', label: 'Inkorg' },
]

export default function Nav() {
  const path = usePathname()
  return (
    <nav className="border-b border-stone-200 bg-white">
      <div className="max-w-3xl mx-auto px-6 py-4 flex items-center gap-8">
        <span className="font-semibold tracking-tight text-stone-900">Workshop KB</span>
        <div className="flex gap-6">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`text-sm transition-colors ${
                path === href
                  ? 'text-stone-900 font-medium'
                  : 'text-stone-400 hover:text-stone-700'
              }`}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  )
}

'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
  {
    href: '/',
    label: 'Idag',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="4"/>
        <line x1="12" y1="2" x2="12" y2="4"/>
        <line x1="12" y1="20" x2="12" y2="22"/>
        <line x1="2" y1="12" x2="4" y2="12"/>
        <line x1="20" y1="12" x2="22" y2="12"/>
        <line x1="4.93" y1="4.93" x2="6.34" y2="6.34"/>
        <line x1="17.66" y1="17.66" x2="19.07" y2="19.07"/>
        <line x1="4.93" y1="19.07" x2="6.34" y2="17.66"/>
        <line x1="17.66" y1="6.34" x2="19.07" y2="4.93"/>
      </svg>
    ),
  },
  {
    href: '/browse',
    label: 'Bläddra',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1"/>
        <rect x="14" y="3" width="7" height="7" rx="1"/>
        <rect x="3" y="14" width="7" height="7" rx="1"/>
        <rect x="14" y="14" width="7" height="7" rx="1"/>
      </svg>
    ),
  },
  {
    href: '/books',
    label: 'Böcker',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 016.5 17H20"/>
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/>
      </svg>
    ),
  },
  {
    href: '/images',
    label: 'Bildbank',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2"/>
        <circle cx="8.5" cy="8.5" r="1.5"/>
        <path d="M21 15l-5-5L5 21"/>
      </svg>
    ),
  },
  {
    href: '/add',
    label: 'Lägg till',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9"/>
        <line x1="12" y1="8" x2="12" y2="16"/>
        <line x1="8" y1="12" x2="16" y2="12"/>
      </svg>
    ),
  },
  {
    href: '/inbox',
    label: 'Inkorg',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 12h-6l-2 3H10l-2-3H2"/>
        <path d="M5.45 5.11L2 12v6a2 2 0 002 2h16a2 2 0 002-2v-6l-3.45-6.89A2 2 0 0016.76 4H7.24a2 2 0 00-1.79 1.11z"/>
      </svg>
    ),
  },
  {
    href: '/clients',
    label: 'Kunder',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <path d="M23 21v-2a4 4 0 00-3-3.87"/>
        <path d="M16 3.13a4 4 0 010 7.75"/>
      </svg>
    ),
  },
]

export default function Nav() {
  const path = usePathname()

  return (
    <nav className="fixed left-0 top-0 h-screen w-16 border-r border-stone-200 bg-white flex flex-col items-center py-6 z-50">

      {/* Logo */}
      <div className="w-8 h-8 rounded-full bg-[#2EC4B6] flex items-center justify-center mb-8 shrink-0">
        <span style={{ fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif', fontSize: '13px', fontWeight: 700, color: 'white', letterSpacing: '-0.02em' }}>I</span>
      </div>

      {/* Nav links */}
      <div className="flex flex-col items-center gap-1 flex-1">
        {links.map(({ href, label, icon }) => {
          const active = href === '/' ? path === href : path.startsWith(href)
          return (
            <div key={href} className="relative group">
              <Link
                href={href}
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                  active
                    ? 'text-[#2EC4B6] bg-[#2EC4B6]/10'
                    : 'text-stone-400 hover:text-stone-900 hover:bg-stone-100'
                }`}
              >
                <span className="w-[20px] h-[20px] block">{icon}</span>
              </Link>
              {/* Tooltip */}
              <span className="pointer-events-none absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-stone-900 text-white rounded-md px-2 py-1 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ fontSize: '11px', fontWeight: 500, fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif' }}>
                {label}
              </span>
            </div>
          )
        })}
      </div>

      {/* Logout */}
      <form action="/auth/signout" method="post" className="relative group">
        <button
          type="submit"
          className="w-10 h-10 rounded-xl flex items-center justify-center text-stone-300 hover:text-stone-600 hover:bg-stone-100 transition-colors"
        >
          <span className="w-[20px] h-[20px] block">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </span>
        </button>
        <span className="pointer-events-none absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-stone-900 text-white rounded-md px-2 py-1 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ fontSize: '11px', fontWeight: 500, fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif' }}>
          Logga ut
        </span>
      </form>

    </nav>
  )
}

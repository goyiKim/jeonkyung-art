'use client'

import { useState, useEffect } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

type Lang = 'ko' | 'en'

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()
  const lang: Lang = searchParams.get('lang') === 'en' ? 'en' : 'ko'

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  // 메뉴 열릴 때 body scroll 잠금
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  function toggleLang() {
    const next: Lang = lang === 'ko' ? 'en' : 'ko'
    const params = new URLSearchParams(window.location.search)
    params.set('lang', next)
    router.replace(`${pathname}?${params.toString()}`, { scroll: false })
  }

  function withLang(href: string) {
    return lang === 'en' ? `${href}?lang=en` : href
  }

  const isActive = (href: string) => pathname.startsWith(href)

  const navItems = [
    { href: '/works', label: 'Works' },
    { href: '/exhibitions', label: lang === 'en' ? 'Exhibitions' : '전시' },
    { href: '/about', label: 'About' },
  ]

  const glassClass = scrolled || menuOpen
    ? 'bg-[#FAFAFA]/95 backdrop-blur-md border-b border-neutral-100'
    : 'bg-transparent'

  return (
    <header className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${glassClass}`}>
      <div className="max-w-6xl mx-auto px-5 h-14 flex items-center justify-between">

        {/* 로고 */}
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="text-sm text-neutral-700 hover:text-neutral-500 transition-colors tracking-wide shrink-0"
        >
          전경 <span className="text-neutral-400 font-light">/ Jeon Kyung</span>
        </Link>

        {/* 데스크탑 네비 */}
        <nav className="hidden sm:flex items-center gap-7">
          {navItems.map(({ href, label }) => (
            <Link
              key={href}
              href={withLang(href)}
              className={`text-sm transition-colors ${
                isActive(href)
                  ? 'text-neutral-800'
                  : 'text-neutral-400 hover:text-neutral-700'
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* 오른쪽: 언어 토글 + 햄버거 */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleLang}
            aria-label="언어 전환"
            className="flex items-center text-xs rounded-full border border-neutral-200 overflow-hidden"
          >
            <span className={`px-2.5 py-1.5 transition-colors ${lang === 'ko' ? 'bg-neutral-800 text-white' : 'text-neutral-400 hover:text-neutral-600'}`}>
              KO
            </span>
            <span className={`px-2.5 py-1.5 transition-colors ${lang === 'en' ? 'bg-neutral-800 text-white' : 'text-neutral-400 hover:text-neutral-600'}`}>
              EN
            </span>
          </button>

          {/* 햄버거 (모바일) */}
          <button
            type="button"
            className="sm:hidden w-8 h-8 flex items-center justify-center text-neutral-500 hover:text-neutral-800 transition-colors"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? '메뉴 닫기' : '메뉴 열기'}
          >
            {menuOpen ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* 모바일 드롭다운 */}
      {menuOpen && (
        <nav className="sm:hidden border-t border-neutral-100 px-5 py-5 flex flex-col gap-5">
          {navItems.map(({ href, label }) => (
            <Link
              key={href}
              href={withLang(href)}
              onClick={() => setMenuOpen(false)}
              className={`text-base transition-colors ${
                isActive(href)
                  ? 'text-neutral-800 font-medium'
                  : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  )
}

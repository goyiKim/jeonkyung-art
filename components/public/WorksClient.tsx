'use client'

import { useState, useMemo, useCallback, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import type { ArtworkWithSeries, Series } from '@/lib/types'

type Lang = 'ko' | 'en'

function t(ko: string | null | undefined, en: string | null | undefined, lang: Lang) {
  if (lang === 'en') return en?.trim() || ko?.trim() || ''
  return ko?.trim() || ''
}

// ─── 작품 카드 ────────────────────────────────────────────────────────────────

function ArtworkCard({ artwork, lang }: { artwork: ArtworkWithSeries; lang: Lang }) {
  const title = t(artwork.title, artwork.title_en, lang)
  const seriesName = artwork.series ? t(artwork.series.name, artwork.series.name_en, lang) : null

  return (
    <Link href={`/works/${artwork.id}`} className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 rounded-sm">
      {/* 이미지 */}
      <div className="relative overflow-hidden bg-neutral-100">
        {artwork.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={artwork.thumbnail_url ?? artwork.image_url}
            alt={title}
            className="w-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="aspect-[4/5] w-full flex items-center justify-center">
            <svg className="w-10 h-10 text-neutral-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}

        {/* Sold 배지 */}
        {artwork.is_sold && (
          <div className="absolute bottom-2 left-2">
            <span className="text-[9px] tracking-[0.18em] uppercase px-2 py-0.5 bg-white/90 text-neutral-500 rounded-full">
              Sold
            </span>
          </div>
        )}
      </div>

      {/* 텍스트 */}
      <div className="pt-3 space-y-0.5">
        <p
          className="text-sm text-neutral-800 leading-snug group-hover:text-neutral-500 transition-colors"
          style={{ fontFamily: '"Georgia", "Times New Roman", serif' }}
        >
          {title}
        </p>
        {seriesName && (
          <p className="text-[11px] tracking-wide text-neutral-400 uppercase">{seriesName}</p>
        )}
        {artwork.year && (
          <p className="text-xs text-neutral-400">{artwork.year}</p>
        )}
      </div>
    </Link>
  )
}

// ─── 메인 컴포넌트 ────────────────────────────────────────────────────────────

interface Props {
  artworks: ArtworkWithSeries[]
  seriesList: Pick<Series, 'id' | 'name' | 'name_en'>[]
  selectedSeries: string
  initialLang: Lang
}

export function WorksClient({ artworks, seriesList, selectedSeries, initialLang }: Props) {
  const [lang, setLang] = useState<Lang>(initialLang)
  const router = useRouter()
  const pathname = usePathname()

  // Header의 lang 토글과 동기화
  useEffect(() => { setLang(initialLang) }, [initialLang])

  const handleSeriesFilter = useCallback((seriesId: string) => {
    const params = new URLSearchParams(window.location.search)
    if (seriesId === 'all') {
      params.delete('series')
    } else {
      params.set('series', seriesId)
    }
    router.push(`${pathname}?${params.toString()}`, { scroll: false })
  }, [router, pathname])

  // 필터링
  const filtered = useMemo(() => {
    if (selectedSeries === 'all') return artworks
    return artworks.filter((a) => a.series?.id === selectedSeries)
  }, [artworks, selectedSeries])

  return (
    <div className="min-h-screen bg-[#FAFAFA]">

      {/* ── 헤더 ────────────────────────────────────────────────────────── */}
      <header className="max-w-6xl mx-auto px-5 pt-10 pb-8">
        <h1
          className="text-3xl sm:text-4xl font-extralight text-neutral-800 tracking-widest mb-8"
          style={{ fontFamily: lang === 'en' ? '"Georgia", "Times New Roman", serif' : 'inherit' }}
        >
          Works
        </h1>

        {/* 시리즈 필터 탭 */}
        <div className="flex items-center gap-0 overflow-x-auto scrollbar-none -mx-1 px-1">
          {/* 전체 탭 */}
          <button
            type="button"
            onClick={() => handleSeriesFilter('all')}
            className={`shrink-0 px-4 py-2 text-sm transition-colors border-b-2 ${
              selectedSeries === 'all'
                ? 'border-neutral-800 text-neutral-800 font-medium'
                : 'border-transparent text-neutral-400 hover:text-neutral-600'
            }`}
          >
            {lang === 'en' ? 'All' : '전체'}
          </button>

          {seriesList.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => handleSeriesFilter(s.id)}
              className={`shrink-0 px-4 py-2 text-sm transition-colors border-b-2 ${
                selectedSeries === s.id
                  ? 'border-neutral-800 text-neutral-800 font-medium'
                  : 'border-transparent text-neutral-400 hover:text-neutral-600'
              }`}
            >
              {t(s.name, s.name_en, lang)}
            </button>
          ))}
        </div>

        {/* 구분선 */}
        <div className="border-b border-neutral-200 -mx-5 px-5" />
      </header>

      {/* ── 작품 그리드 ──────────────────────────────────────────────────── */}
      <main className="max-w-6xl mx-auto px-5 pb-20">
        {filtered.length === 0 ? (
          <p className="text-center text-sm text-neutral-400 py-24">
            {lang === 'en' ? 'No artworks found.' : '작품이 없습니다.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
            {filtered.map((artwork) => (
              <ArtworkCard key={artwork.id} artwork={artwork} lang={lang} />
            ))}
          </div>
        )}
      </main>

      {/* ── 푸터 ────────────────────────────────────────────────────────── */}
      <footer className="border-t border-neutral-100 py-8 text-center">
        <p className="text-xs text-neutral-300">© {new Date().getFullYear()} Jeon Kyung</p>
      </footer>
    </div>
  )
}

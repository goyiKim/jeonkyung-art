'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import type { ArtworkWithSeries, Exhibition } from '@/lib/types'
import { parseAwards } from '@/lib/types'

type Lang = 'ko' | 'en'

function t(ko: string | null | undefined, en: string | null | undefined, lang: Lang) {
  if (lang === 'en') return en?.trim() || ko?.trim() || ''
  return ko?.trim() || ''
}

function formatSize(width: number | null, height: number | null) {
  if (!width && !height) return null
  if (width && height) return `${width} × ${height} cm`
  return `${width ?? height} cm`
}

function formatPrice(price: number) {
  return price.toLocaleString('ko-KR') + '원'
}

function formatDateRange(start: string | null, end: string | null) {
  if (!start) return ''
  const s = start.slice(0, 7).replace('-', '.')
  if (!end) return s
  const e = end.slice(0, 7).replace('-', '.')
  return `${s} – ${e}`
}

interface Props {
  artwork: ArtworkWithSeries
  exhibitions: Exhibition[]
  prevArtwork: { id: string; title: string; title_en: string | null } | null
  nextArtwork: { id: string; title: string; title_en: string | null } | null
  initialLang: Lang
  kakaoUrl: string
}

export function WorkDetailClient({
  artwork,
  exhibitions,
  prevArtwork,
  nextArtwork,
  initialLang,
  kakaoUrl,
}: Props) {
  const [lang, setLang] = useState<Lang>(initialLang)

  useEffect(() => { setLang(initialLang) }, [initialLang])

  const title = t(artwork.title, artwork.title_en, lang)
  const seriesName = artwork.series ? t(artwork.series.name, artwork.series.name_en, lang) : null
  const medium = t(artwork.medium, artwork.medium_en, lang)
  const description = t(artwork.description, artwork.description_en, lang)
  const size = formatSize(artwork.width, artwork.height)
  const awards = parseAwards(artwork.awards)

  return (
    <div className="min-h-screen bg-[#FAFAFA]">

      {/* ── 메인 콘텐츠 ─────────────────────────────────────────────────── */}
      <main className="max-w-6xl mx-auto px-5 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">

          {/* 왼쪽: 이미지 */}
          <div className="lg:sticky lg:top-20 lg:self-start">
            {artwork.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={artwork.image_url}
                alt={title}
                className="w-full object-contain rounded-sm"
              />
            ) : (
              <div className="aspect-[4/5] w-full bg-neutral-100 flex items-center justify-center rounded-sm">
                <svg className="w-12 h-12 text-neutral-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            )}
          </div>

          {/* 오른쪽: 정보 */}
          <div className="flex flex-col gap-8">

            {/* 시리즈 + 제목 */}
            <div>
              {seriesName && (
                <p className="text-xs tracking-widest uppercase text-neutral-400 mb-2">{seriesName}</p>
              )}
              <h1
                className="text-2xl sm:text-3xl font-extralight text-neutral-800 leading-snug"
                style={{ fontFamily: lang === 'en' ? '"Georgia", "Times New Roman", serif' : 'inherit' }}
              >
                {title}
              </h1>
              {artwork.is_sold && (
                <span className="inline-block mt-2 text-[10px] tracking-[0.18em] uppercase px-2.5 py-1 bg-neutral-100 text-neutral-500 rounded-full">
                  Sold
                </span>
              )}
            </div>

            {/* 작품 정보 */}
            <dl className="space-y-2 text-sm">
              {artwork.year && (
                <div className="flex gap-4">
                  <dt className="w-20 shrink-0 text-neutral-400">{lang === 'en' ? 'Year' : '제작연도'}</dt>
                  <dd className="text-neutral-700">{artwork.year}</dd>
                </div>
              )}
              {size && (
                <div className="flex gap-4">
                  <dt className="w-20 shrink-0 text-neutral-400">{lang === 'en' ? 'Size' : '사이즈'}</dt>
                  <dd className="text-neutral-700">{size}</dd>
                </div>
              )}
              {medium && (
                <div className="flex gap-4">
                  <dt className="w-20 shrink-0 text-neutral-400">{lang === 'en' ? 'Medium' : '재료'}</dt>
                  <dd className="text-neutral-700">{medium}</dd>
                </div>
              )}
              {artwork.price !== null && artwork.price_visible && (
                <div className="flex gap-4">
                  <dt className="w-20 shrink-0 text-neutral-400">{lang === 'en' ? 'Price' : '가격'}</dt>
                  <dd className="text-neutral-700">{formatPrice(artwork.price)}</dd>
                </div>
              )}
            </dl>

            {/* 설명 */}
            {description && (
              <div className="border-t border-neutral-100 pt-6">
                <p className="text-sm text-neutral-600 leading-relaxed whitespace-pre-line">{description}</p>
              </div>
            )}

            {/* 수상 */}
            {awards.length > 0 && (
              <div className="border-t border-neutral-100 pt-6">
                <h2 className="text-xs tracking-widest uppercase text-neutral-400 mb-3">
                  {lang === 'en' ? 'Awards' : '수상'}
                </h2>
                <ul className="space-y-2">
                  {awards.map((award, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-amber-400 mt-0.5">🏆</span>
                      <div>
                        <p className="text-sm text-neutral-700">
                          {lang === 'en' ? (award.title_en?.trim() || award.title) : award.title}
                        </p>
                        <p className="text-xs text-neutral-400">{award.organization} · {award.year}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 전시 목록 */}
            {exhibitions.length > 0 && (
              <div className="border-t border-neutral-100 pt-6">
                <h2 className="text-xs tracking-widest uppercase text-neutral-400 mb-3">
                  {lang === 'en' ? 'Exhibitions' : '전시'}
                </h2>
                <ul className="space-y-3">
                  {exhibitions.map((ex) => (
                    <li key={ex.id}>
                      <Link
                        href={`/exhibition/${ex.slug}`}
                        className="group flex flex-col gap-0.5"
                      >
                        <span className="text-sm text-neutral-700 group-hover:text-neutral-500 transition-colors">
                          {t(ex.title, ex.title_en, lang)}
                        </span>
                        <span className="text-xs text-neutral-400">
                          {ex.venue && `${ex.venue} · `}{formatDateRange(ex.start_date, ex.end_date)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 문의 버튼 */}
            <div className="border-t border-neutral-100 pt-6">
              <a
                href={kakaoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-neutral-800 text-white text-sm rounded-full hover:bg-neutral-700 transition-colors"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 3C6.477 3 2 6.477 2 10.5c0 2.622 1.528 4.93 3.844 6.313L4.9 20.1a.5.5 0 00.71.59l4.09-2.045C10.21 18.88 11.09 19 12 19c5.523 0 10-3.477 10-7.5S17.523 3 12 3z" />
                </svg>
                {lang === 'en' ? 'Inquire' : '카카오로 문의'}
              </a>
            </div>
          </div>
        </div>
      </main>

      {/* ── 이전/다음 네비게이션 ─────────────────────────────────────────── */}
      <nav className="border-t border-neutral-100 mt-8">
        <div className="max-w-6xl mx-auto px-5 py-6 grid grid-cols-2 gap-4">
          <div>
            {prevArtwork && (
              <Link
                href={`/works/${prevArtwork.id}${lang === 'en' ? '?lang=en' : ''}`}
                className="group flex flex-col gap-1"
              >
                <span className="text-xs text-neutral-400 flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
                  </svg>
                  {lang === 'en' ? 'Previous' : '이전'}
                </span>
                <span className="text-sm text-neutral-700 group-hover:text-neutral-500 transition-colors line-clamp-1">
                  {t(prevArtwork.title, prevArtwork.title_en, lang)}
                </span>
              </Link>
            )}
          </div>
          <div className="text-right">
            {nextArtwork && (
              <Link
                href={`/works/${nextArtwork.id}${lang === 'en' ? '?lang=en' : ''}`}
                className="group flex flex-col gap-1 items-end"
              >
                <span className="text-xs text-neutral-400 flex items-center gap-1">
                  {lang === 'en' ? 'Next' : '다음'}
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
                  </svg>
                </span>
                <span className="text-sm text-neutral-700 group-hover:text-neutral-500 transition-colors line-clamp-1">
                  {t(nextArtwork.title, nextArtwork.title_en, lang)}
                </span>
              </Link>
            )}
          </div>
        </div>

        {/* 전체 작품 보기 */}
        <div className="border-t border-neutral-100 py-4 text-center">
          <Link
            href={`/works${lang === 'en' ? '?lang=en' : ''}`}
            className="text-xs text-neutral-400 hover:text-neutral-700 transition-colors tracking-wide"
          >
            {lang === 'en' ? 'View All Works' : '전체 작품 보기'}
          </Link>
        </div>
      </nav>

      {/* ── 푸터 ────────────────────────────────────────────────────────── */}
      <footer className="py-8 text-center">
        <p className="text-xs text-neutral-300">© {new Date().getFullYear()} Jeon Kyung</p>
      </footer>
    </div>
  )
}

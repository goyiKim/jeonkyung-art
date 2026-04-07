'use client'

import { useState, useCallback, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import type { Exhibition } from '@/lib/types'

type Lang = 'ko' | 'en'
type ExhibitionWithCount = Exhibition & { exhibition_artworks: { count: number }[] }

function t(ko: string | null | undefined, en: string | null | undefined, lang: Lang) {
  if (lang === 'en') return en?.trim() || ko?.trim() || ''
  return ko?.trim() || ''
}

function formatDate(dateStr: string | null, lang: Lang) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  if (lang === 'en') {
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
  }
  return d.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })
}

function formatDateRange(start: string | null, end: string | null, lang: Lang) {
  if (!start && !end) return ''
  if (start && end) return `${formatDate(start, lang)} – ${formatDate(end, lang)}`
  if (start) return `${formatDate(start, lang)} –`
  return `– ${formatDate(end, lang)}`
}

// ─── 전시 카드 ───────────────────────────────────────────────────────────────

interface CardProps {
  exhibition: ExhibitionWithCount
  lang: Lang
  variant: 'ongoing' | 'upcoming' | 'ended'
}

function ExhibitionCard({ exhibition: ex, lang, variant }: CardProps) {
  const title = t(ex.title, ex.title_en, lang)
  const venue = t(ex.venue, ex.venue_en, lang)
  const artworkCount = ex.exhibition_artworks?.[0]?.count ?? 0
  const dateRange = formatDateRange(ex.start_date, ex.end_date, lang)

  const isEnded = variant === 'ended'

  return (
    <div className={`rounded-lg border p-6 flex flex-col gap-4 transition-colors ${
      isEnded
        ? 'border-neutral-200 bg-neutral-50/50'
        : 'border-neutral-200 bg-white'
    }`}>
      <div className="flex flex-col gap-2 flex-1">
        {/* 상태 배지 */}
        {variant === 'ongoing' && (
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] tracking-widest uppercase text-emerald-600 font-medium">
              {lang === 'en' ? 'On View' : '진행 중'}
            </span>
          </div>
        )}

        {/* 전시명 */}
        <h3
          className={`text-lg font-light leading-snug ${isEnded ? 'text-neutral-500' : 'text-neutral-800'}`}
          style={{ fontFamily: lang === 'en' ? '"Georgia", "Times New Roman", serif' : 'inherit' }}
        >
          {title}
        </h3>

        {/* 장소 */}
        {venue && (
          <p className={`text-sm ${isEnded ? 'text-neutral-400' : 'text-neutral-500'}`}>
            {venue}
          </p>
        )}

        {/* 기간 */}
        {dateRange && (
          <p className={`text-sm font-light tracking-wide ${isEnded ? 'text-neutral-400' : 'text-neutral-600'}`}>
            {dateRange}
          </p>
        )}

        {/* 출품작 수 */}
        {artworkCount > 0 && (
          <p className="text-xs text-neutral-400 mt-1">
            {lang === 'en' ? `${artworkCount} works` : `작품 ${artworkCount}점`}
          </p>
        )}
      </div>

      {/* 버튼 */}
      <div className="pt-2 border-t border-neutral-100">
        <Link
          href={`/exhibition/${ex.slug}`}
          className={`inline-flex items-center gap-1.5 text-sm transition-colors ${
            isEnded
              ? 'text-neutral-400 hover:text-neutral-600'
              : 'text-neutral-700 hover:text-neutral-500'
          }`}
        >
          {isEnded
            ? (lang === 'en' ? 'View Archive' : '아카이브 보기')
            : (lang === 'en' ? 'View Exhibition' : '전시 보기')}
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>
    </div>
  )
}

// ─── 메인 컴포넌트 ────────────────────────────────────────────────────────────

interface Props {
  ongoing: ExhibitionWithCount[]
  upcoming: ExhibitionWithCount[]
  ended: ExhibitionWithCount[]
  initialLang: Lang
}

export function ExhibitionsClient({ ongoing, upcoming, ended, initialLang }: Props) {
  const [lang, setLang] = useState<Lang>(initialLang)

  useEffect(() => { setLang(initialLang) }, [initialLang])

  const hasOngoing = ongoing.length > 0
  const hasUpcoming = upcoming.length > 0
  const hasEnded = ended.length > 0

  return (
    <div className="min-h-screen bg-[#FAFAFA]">

      {/* ── 헤더 ────────────────────────────────────────────────────────── */}
      <header className="max-w-5xl mx-auto px-5 pt-10 pb-10">
        <h1
          className="text-3xl sm:text-4xl font-extralight text-neutral-800 tracking-widest"
          style={{ fontFamily: lang === 'en' ? '"Georgia", "Times New Roman", serif' : 'inherit' }}
        >
          {lang === 'en' ? 'Exhibitions' : '전시'}
        </h1>
      </header>

      <div className="max-w-5xl mx-auto px-5 pb-24 flex flex-col gap-16">

        {/* ── 섹션 1: 현재 진행 중 ──────────────────────────────────────── */}
        {hasOngoing && (
          <section>
            <div className="flex items-baseline gap-3 mb-6 border-b border-neutral-200 pb-3">
              <h2 className="text-sm font-medium tracking-widest uppercase text-neutral-800">
                {lang === 'en' ? 'On View' : '현재 전시'}
              </h2>
              <span className="text-xs text-neutral-400 font-light">
                {lang === 'en' ? '/ On View' : '/ On View'}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ongoing.map((ex) => (
                <ExhibitionCard key={ex.id} exhibition={ex} lang={lang} variant="ongoing" />
              ))}
            </div>
          </section>
        )}

        {/* ── 섹션 2: 예정 전시 ────────────────────────────────────────── */}
        {hasUpcoming && (
          <section>
            <div className="flex items-baseline gap-3 mb-6 border-b border-neutral-200 pb-3">
              <h2 className="text-sm font-medium tracking-widest uppercase text-neutral-800">
                {lang === 'en' ? 'Upcoming' : '예정'}
              </h2>
              <span className="text-xs text-neutral-400 font-light">/ Upcoming</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {upcoming.map((ex) => (
                <ExhibitionCard key={ex.id} exhibition={ex} lang={lang} variant="upcoming" />
              ))}
            </div>
          </section>
        )}

        {/* ── 섹션 3: 지난 전시 ────────────────────────────────────────── */}
        {hasEnded && (
          <section>
            <div className="flex items-baseline gap-3 mb-6 border-b border-neutral-200 pb-3">
              <h2 className="text-sm font-medium tracking-widest uppercase text-neutral-800">
                {lang === 'en' ? 'Archive' : '지난 전시'}
              </h2>
              <span className="text-xs text-neutral-400 font-light">/ Archive</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ended.map((ex) => (
                <ExhibitionCard key={ex.id} exhibition={ex} lang={lang} variant="ended" />
              ))}
            </div>
          </section>
        )}

        {/* 전시가 아무것도 없을 때 */}
        {!hasOngoing && !hasUpcoming && !hasEnded && (
          <p className="text-center text-sm text-neutral-400 py-24">
            {lang === 'en' ? 'No exhibitions yet.' : '등록된 전시가 없습니다.'}
          </p>
        )}
      </div>

      {/* ── 푸터 ────────────────────────────────────────────────────────── */}
      <footer className="border-t border-neutral-100 py-8 text-center">
        <p className="text-xs text-neutral-300">© {new Date().getFullYear()} Jeon Kyung</p>
      </footer>
    </div>
  )
}

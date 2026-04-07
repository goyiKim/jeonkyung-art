'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { parseAwards } from '@/lib/types'
import type { ExhibitionWithArtworkSeries, ArtworkWithSeries, Award } from '@/lib/types'

// ─── 헬퍼 ─────────────────────────────────────────────────────────────────────

type Lang = 'ko' | 'en'

/** 한/영 필드 폴백 */
function t(ko: string | null | undefined, en: string | null | undefined, lang: Lang): string {
  if (lang === 'en') return en?.trim() || ko?.trim() || ''
  return ko?.trim() || ''
}

function formatPrice(price: number | null, visible: boolean, lang: Lang): string {
  if (!visible || price === null) return lang === 'en' ? 'Price on request' : '가격 문의'
  return `₩\u2009${price.toLocaleString('ko-KR')}`
}

function formatSize(w: number | null, h: number | null): string | null {
  if (!w && !h) return null
  if (w && h) return `${w} × ${h} cm`
  return `${w ?? h} cm`
}

function formatDateRange(start: string | null, end: string | null): string {
  if (!start && !end) return ''
  const fmt = (d: string) => d.slice(0, 10).replace(/-/g, '.')
  if (start && end) return `${fmt(start)} – ${fmt(end)}`
  return fmt(start ?? end ?? '')
}

// ─── KakaoTalk 아이콘 ─────────────────────────────────────────────────────────

function KakaoIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 3C6.477 3 2 6.477 2 10.8c0 2.726 1.608 5.13 4.04 6.59L5.1 21l4.547-2.98A11.6 11.6 0 0 0 12 18.6c5.523 0 10-3.477 10-7.8S17.523 3 12 3Z" />
    </svg>
  )
}

// ─── 작품 상세 모달 ───────────────────────────────────────────────────────────

interface ModalProps {
  artwork: ArtworkWithSeries
  lang: Lang
  kakaoUrl: string
  onClose: () => void
}

function ArtworkModal({ artwork, lang, kakaoUrl, onClose }: ModalProps) {
  const awards: Award[] = parseAwards(artwork.awards as unknown)
  const size = formatSize(artwork.width, artwork.height)

  // body scroll lock
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [])

  // ESC 닫기
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const description = t(artwork.description, artwork.description_en, lang)
  const mediumText  = t(artwork.medium, artwork.medium_en, lang)

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Panel */}
      <div
        className="relative bg-white w-full sm:w-auto sm:max-w-2xl sm:mx-4 sm:rounded-2xl rounded-t-2xl max-h-[92dvh] overflow-y-auto overscroll-contain"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 닫기 버튼 */}
        <button
          onClick={onClose}
          className="sticky top-3 right-3 float-right z-10 ml-3 w-8 h-8 flex items-center justify-center bg-white/90 backdrop-blur-sm rounded-full text-neutral-400 hover:text-neutral-700 transition-colors shadow-sm"
          aria-label="닫기"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* 이미지 */}
        {artwork.image_url && (
          <div className="bg-[#f5f5f3]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={artwork.image_url}
              alt={t(artwork.title, artwork.title_en, lang)}
              className="w-full max-h-[60dvh] object-contain"
            />
          </div>
        )}

        {/* 작품 정보 */}
        <div className="px-6 py-6 space-y-5">

          {/* 판매 상태 */}
          {artwork.is_sold && (
            <span className="inline-block text-[10px] tracking-[0.15em] uppercase px-2.5 py-0.5 border border-neutral-300 text-neutral-400 rounded-full">
              {lang === 'en' ? 'Sold' : '판매 완료'}
            </span>
          )}

          {/* 제목 */}
          <div>
            <h2
              className="text-xl font-light text-neutral-800 leading-snug"
              style={{ fontFamily: '"Georgia", "Times New Roman", serif' }}
            >
              {t(artwork.title, artwork.title_en, lang)}
            </h2>
            {artwork.title_en && lang === 'ko' && (
              <p className="text-sm text-neutral-400 mt-0.5 italic">{artwork.title_en}</p>
            )}
            {artwork.title && lang === 'en' && artwork.title_en && (
              <p className="text-sm text-neutral-400 mt-0.5">{artwork.title}</p>
            )}
          </div>

          {/* 메타 정보 */}
          <div className="space-y-1.5 text-sm text-neutral-500">
            {artwork.series && (
              <p className="text-xs tracking-wide text-neutral-400 uppercase">
                {t(artwork.series.name, artwork.series.name_en, lang)}
              </p>
            )}
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-neutral-600">
              {artwork.year && <span>{artwork.year}</span>}
              {mediumText && <span>{mediumText}</span>}
              {size && <span>{size}</span>}
            </div>
          </div>

          {/* 가격 */}
          <p className={`text-base font-medium ${artwork.is_sold ? 'line-through text-neutral-300' : 'text-neutral-800'}`}>
            {formatPrice(artwork.price, artwork.price_visible, lang)}
          </p>

          {/* 설명 */}
          {description && (
            <p className="text-sm text-neutral-600 leading-relaxed whitespace-pre-line border-t border-neutral-100 pt-4">
              {description}
            </p>
          )}

          {/* 수상 이력 */}
          {awards.length > 0 && (
            <div className="border-t border-neutral-100 pt-4">
              <p className="text-[10px] tracking-[0.15em] uppercase text-neutral-400 mb-2">
                {lang === 'en' ? 'Awards' : '수상'}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {awards.map((award, i) => (
                  <span
                    key={i}
                    className="text-[11px] px-2.5 py-1 border border-neutral-200 rounded-full text-neutral-500 leading-none"
                  >
                    {t(award.title, award.title_en, lang)}&ensp;{award.year}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* 문의 버튼 */}
          <a
            href={kakaoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-3.5 bg-[#FEE500] hover:bg-[#f0d800] text-[#3C1E1E] text-sm font-medium rounded-xl transition-colors"
          >
            <KakaoIcon className="w-5 h-5" />
            {lang === 'en' ? 'Inquire about this work' : '작품 문의하기'}
          </a>
        </div>
      </div>
    </div>
  )
}

// ─── 작품 카드 ────────────────────────────────────────────────────────────────

interface CardProps {
  artwork: ArtworkWithSeries
  lang: Lang
  onClick: () => void
}

function ArtworkCard({ artwork, lang, onClick }: CardProps) {
  const size = formatSize(artwork.width, artwork.height)
  const priceStr = formatPrice(artwork.price, artwork.price_visible, lang)

  return (
    <button
      type="button"
      onClick={onClick}
      className="group text-left w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 rounded-sm"
    >
      {/* 이미지 */}
      <div className="relative overflow-hidden bg-neutral-100 aspect-[4/5]">
        {artwork.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={artwork.thumbnail_url ?? artwork.image_url}
            alt={t(artwork.title, artwork.title_en, lang)}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <svg className="w-10 h-10 text-neutral-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
        {artwork.is_sold && (
          <div className="absolute bottom-2 left-2">
            <span className="text-[9px] tracking-[0.18em] uppercase px-2 py-0.5 bg-white/90 text-neutral-500 rounded-full">
              {lang === 'en' ? 'Sold' : '판매 완료'}
            </span>
          </div>
        )}
      </div>

      {/* 텍스트 */}
      <div className="pt-3 space-y-0.5">
        <p
          className="text-sm text-neutral-800 leading-snug group-hover:text-neutral-600 transition-colors"
          style={{ fontFamily: '"Georgia", "Times New Roman", serif' }}
        >
          {t(artwork.title, artwork.title_en, lang)}
        </p>
        {artwork.series && (
          <p className="text-[11px] tracking-wide text-neutral-400 uppercase">
            {t(artwork.series.name, artwork.series.name_en, lang)}
          </p>
        )}
        {size && (
          <p className="text-xs text-neutral-400">{size}</p>
        )}
        <p className={`text-xs pt-0.5 ${artwork.is_sold ? 'text-neutral-300 line-through' : 'text-neutral-500'}`}>
          {priceStr}
        </p>
      </div>
    </button>
  )
}

// ─── 메인 컴포넌트 ────────────────────────────────────────────────────────────

interface Props {
  exhibition: ExhibitionWithArtworkSeries
  initialLang: Lang
  kakaoUrl: string
}

export function ExhibitionPageClient({ exhibition, initialLang, kakaoUrl }: Props) {
  const [lang, setLang] = useState<Lang>(initialLang)
  const [selectedArtwork, setSelectedArtwork] = useState<ArtworkWithSeries | null>(null)
  const router = useRouter()
  const pathname = usePathname()

  const toggleLang = useCallback(() => {
    const next: Lang = lang === 'ko' ? 'en' : 'ko'
    setLang(next)
    router.replace(`${pathname}?lang=${next}`, { scroll: false })
  }, [lang, router, pathname])

  const closeModal = useCallback(() => setSelectedArtwork(null), [])

  const artworks = exhibition.exhibition_artworks.map((ea) => ea.artwork)
  const dateRange = formatDateRange(exhibition.start_date, exhibition.end_date)

  return (
    <div
      className="min-h-screen bg-[#FAFAFA]"
      style={{ fontFamily: '"Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif' }}
    >

      {/* ── 상단 바 ──────────────────────────────────────────────────────── */}
      <div className="sticky top-0 z-30 bg-[#FAFAFA]/90 backdrop-blur-md border-b border-neutral-100">
        <div className="max-w-5xl mx-auto px-5 h-12 flex items-center justify-between">
          <span className="text-xs text-neutral-400 tracking-wide">전경 · Jeon Kyung</span>
          <button
            type="button"
            onClick={toggleLang}
            className="flex items-center gap-0 text-xs rounded-full border border-neutral-200 overflow-hidden"
          >
            <span className={`px-3 py-1.5 transition-colors ${lang === 'ko' ? 'bg-neutral-800 text-white' : 'text-neutral-400 hover:text-neutral-600'}`}>
              KO
            </span>
            <span className={`px-3 py-1.5 transition-colors ${lang === 'en' ? 'bg-neutral-800 text-white' : 'text-neutral-400 hover:text-neutral-600'}`}>
              EN
            </span>
          </button>
        </div>
      </div>

      {/* ── 헤더: 전시 정보 ──────────────────────────────────────────────── */}
      <header className="max-w-3xl mx-auto px-6 pt-16 pb-14 text-center">
        <p className="text-[10px] tracking-[0.35em] text-neutral-400 uppercase mb-5">
          {lang === 'en' ? 'Exhibition' : '전시'}
        </p>

        {/* 전시명 */}
        <h1
          className="text-3xl sm:text-4xl font-extralight text-neutral-800 tracking-wide leading-tight mb-2"
          style={{ fontFamily: lang === 'en' ? '"Georgia", "Times New Roman", serif' : 'inherit' }}
        >
          {t(exhibition.title, exhibition.title_en, lang)}
        </h1>

        {/* 부제 (다른 언어) */}
        {lang === 'ko' && exhibition.title_en && (
          <p className="text-base text-neutral-400 font-light italic mb-6">{exhibition.title_en}</p>
        )}
        {lang === 'en' && exhibition.title && exhibition.title !== exhibition.title_en && (
          <p className="text-base text-neutral-400 font-light mb-6">{exhibition.title}</p>
        )}

        {/* 장소 · 기간 */}
        {(exhibition.venue || dateRange) && (
          <div className="flex items-center justify-center gap-2 text-sm text-neutral-500 mb-8 flex-wrap">
            {exhibition.venue && (
              <span>{t(exhibition.venue, exhibition.venue_en, lang)}</span>
            )}
            {exhibition.venue && dateRange && (
              <span className="text-neutral-300">·</span>
            )}
            {dateRange && <span>{dateRange}</span>}
          </div>
        )}

        {/* 전시 설명 */}
        {(exhibition.description || exhibition.description_en) && (
          <p className="text-sm text-neutral-600 leading-relaxed whitespace-pre-line max-w-xl mx-auto">
            {t(exhibition.description, exhibition.description_en, lang)}
          </p>
        )}
      </header>

      {/* ── 구분선 ──────────────────────────────────────────────────────── */}
      <div className="max-w-5xl mx-auto px-6">
        <div className="border-t border-neutral-200" />
      </div>

      {/* ── 작품 그리드 ──────────────────────────────────────────────────── */}
      <main className="max-w-5xl mx-auto px-5 sm:px-6 py-14">
        {artworks.length === 0 ? (
          <p className="text-center text-sm text-neutral-400 py-20">
            {lang === 'en' ? 'No artworks in this exhibition yet.' : '등록된 작품이 없습니다.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
            {artworks.map((artwork) => (
              <ArtworkCard
                key={artwork.id}
                artwork={artwork}
                lang={lang}
                onClick={() => setSelectedArtwork(artwork)}
              />
            ))}
          </div>
        )}
      </main>

      {/* ── 푸터 ────────────────────────────────────────────────────────── */}
      <footer className="border-t border-neutral-100 bg-[#FAFAFA]">
        <div className="max-w-5xl mx-auto px-6 py-10 flex flex-col items-center gap-5">
          <div className="text-center">
            <p className="text-sm text-neutral-600">전경 · Jeon Kyung</p>
            <p className="text-xs text-neutral-400 mt-0.5">
              {lang === 'en' ? 'Artist' : '작가'}
            </p>
          </div>
          <a
            href={kakaoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-5 py-2.5 bg-[#FEE500] hover:bg-[#f0d800] text-[#3C1E1E] text-sm font-medium rounded-full transition-colors"
          >
            <KakaoIcon className="w-4 h-4" />
            {lang === 'en' ? 'Contact via KakaoTalk' : '카카오톡 문의'}
          </a>
          <p className="text-[10px] text-neutral-300">
            © {new Date().getFullYear()} Jeon Kyung. All rights reserved.
          </p>
        </div>
      </footer>

      {/* ── 작품 모달 ────────────────────────────────────────────────────── */}
      {selectedArtwork && (
        <ArtworkModal
          artwork={selectedArtwork}
          lang={lang}
          kakaoUrl={kakaoUrl}
          onClose={closeModal}
        />
      )}
    </div>
  )
}

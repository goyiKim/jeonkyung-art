'use client'

import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { useTransition, useState } from 'react'
import { deleteArtwork } from '@/lib/actions/artworks'
import { ArtworkQRModal } from '@/components/admin/ArtworkQRModal'
import { cn } from '@/lib/utils'
import type { Artwork, Series } from '@/lib/types'


interface SearchParams {
  series?: string
  sold?: string
  exhibition?: string
  q?: string
}

interface ArtworkWithSeries extends Artwork {
  series: Pick<Series, 'id' | 'name'> | null
}

interface Props {
  artworks: ArtworkWithSeries[]
  seriesList: Pick<Series, 'id' | 'name'>[]
  searchParams: SearchParams
}

export function ArtworkGrid({ artworks, seriesList, searchParams }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const [, startTransition] = useTransition()
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [qrArtwork, setQrArtwork] = useState<ArtworkWithSeries | null>(null)

  function updateFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams as Record<string, string>)
    if (value) {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    router.push(`${pathname}?${params.toString()}`)
  }

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    updateFilter('q', fd.get('q') as string)
  }

  async function handleDelete(artwork: ArtworkWithSeries) {
    if (!confirm(`"${artwork.title}" 작품을 삭제하시겠습니까?`)) return
    setDeletingId(artwork.id)
    startTransition(async () => {
      await deleteArtwork(artwork.id)
      setDeletingId(null)
    })
  }

  return (
    <>
      {/* ── 필터 바 ─────────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 mb-5 flex-wrap">
        {/* 검색 */}
        <form onSubmit={handleSearch} className="flex items-center gap-2">
          <div className="relative">
            <input
              name="q"
              defaultValue={searchParams.q ?? ''}
              placeholder="작품명 검색"
              className="pl-8 pr-3 py-2 border border-neutral-200 rounded-lg text-sm text-neutral-700 placeholder-neutral-300 focus:outline-none focus:border-neutral-400 w-48"
            />
            <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <button type="submit" className="px-3 py-2 border border-neutral-200 rounded-lg text-sm text-neutral-600 hover:border-neutral-400 transition-colors">
            검색
          </button>
          {searchParams.q && (
            <button type="button" onClick={() => updateFilter('q', '')} className="text-xs text-neutral-400 hover:text-neutral-600">
              초기화
            </button>
          )}
        </form>

        <div className="h-4 w-px bg-neutral-200" />

        {/* 시리즈 필터 */}
        <select
          value={searchParams.series ?? ''}
          onChange={(e) => updateFilter('series', e.target.value)}
          className="border border-neutral-200 rounded-lg px-3 py-2 text-sm text-neutral-600 focus:outline-none focus:border-neutral-400"
        >
          <option value="">전체 시리즈</option>
          {seriesList.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>

        {/* 판매 여부 필터 */}
        <select
          value={searchParams.sold ?? ''}
          onChange={(e) => updateFilter('sold', e.target.value)}
          className="border border-neutral-200 rounded-lg px-3 py-2 text-sm text-neutral-600 focus:outline-none focus:border-neutral-400"
        >
          <option value="">판매 전체</option>
          <option value="false">판매 가능</option>
          <option value="true">판매 완료</option>
        </select>

        {/* 전시 배정 여부 필터 */}
        <select
          value={searchParams.exhibition ?? ''}
          onChange={(e) => updateFilter('exhibition', e.target.value)}
          className="border border-neutral-200 rounded-lg px-3 py-2 text-sm text-neutral-600 focus:outline-none focus:border-neutral-400"
        >
          <option value="">전시 전체</option>
          <option value="assigned">전시 배정됨</option>
          <option value="unassigned">전시 미배정</option>
        </select>

        {/* 필터 리셋 */}
        {(searchParams.series || searchParams.sold || searchParams.exhibition) && (
          <button
            onClick={() => router.push(pathname)}
            className="text-xs text-neutral-400 hover:text-neutral-700 transition-colors"
          >
            필터 초기화
          </button>
        )}
      </div>

      {/* ── 작품 그리드 ──────────────────────────────────────────────────────── */}
      {artworks.length === 0 ? (
        <div className="py-20 text-center text-neutral-400">
          <p className="text-sm">등록된 작품이 없습니다.</p>
          <Link href="/admin/artworks/new" className="mt-3 inline-block text-xs text-neutral-500 underline hover:text-neutral-800">
            첫 작품 등록하기
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {artworks.map((artwork) => {
            const isCurrentDeleting = deletingId === artwork.id
            return (
              <div
                key={artwork.id}
                className={cn(
                  'group bg-white border border-neutral-200 rounded-xl overflow-hidden transition-shadow hover:shadow-md',
                  isCurrentDeleting && 'opacity-40 pointer-events-none'
                )}
              >
                {/* 이미지 영역 */}
                <Link href={`/admin/artworks/${artwork.id}`} className="block">
                  <div className="aspect-[4/5] bg-neutral-50 overflow-hidden">
                    {artwork.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={artwork.image_url}
                        alt={artwork.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <svg className="w-10 h-10 text-neutral-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
                            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                  </div>
                </Link>

                {/* 정보 영역 */}
                <div className="p-3">
                  {/* 배지 */}
                  <div className="flex items-center gap-1.5 mb-1.5">
                    {!artwork.is_published && (
                      <span className="text-[10px] px-1.5 py-0.5 bg-neutral-100 text-neutral-400 rounded">비공개</span>
                    )}
                    {artwork.is_sold && (
                      <span className="text-[10px] px-1.5 py-0.5 bg-neutral-800 text-white rounded">Sold</span>
                    )}
                  </div>

                  <Link href={`/admin/artworks/${artwork.id}`}>
                    <p className="text-sm font-medium text-neutral-800 leading-snug truncate hover:text-neutral-600">
                      {artwork.title}
                    </p>
                  </Link>

                  {artwork.series && (
                    <p className="text-xs text-neutral-400 mt-0.5 truncate">{artwork.series.name}</p>
                  )}

                  {artwork.price != null && artwork.price_visible && (
                    <p className="text-xs text-neutral-500 mt-1">
                      {artwork.price.toLocaleString('ko-KR')}원
                    </p>
                  )}

                  {/* 액션 버튼 */}
                  <div className="flex items-center gap-2 mt-2.5 pt-2.5 border-t border-neutral-100">
                    <Link
                      href={`/admin/artworks/${artwork.id}`}
                      className="flex-1 text-center text-xs text-neutral-500 hover:text-neutral-800 transition-colors"
                    >
                      수정
                    </Link>
                    <div className="w-px h-3 bg-neutral-100" />
                    <button
                      type="button"
                      onClick={() => setQrArtwork(artwork)}
                      className="flex-1 text-xs text-neutral-400 hover:text-neutral-700 transition-colors"
                    >
                      QR
                    </button>
                    <div className="w-px h-3 bg-neutral-100" />
                    <button
                      type="button"
                      onClick={() => handleDelete(artwork)}
                      className="flex-1 text-xs text-neutral-400 hover:text-red-500 transition-colors"
                    >
                      삭제
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* QR 모달 */}
      {qrArtwork && (
        <ArtworkQRModal
          artwork={qrArtwork}
          onClose={() => setQrArtwork(null)}
        />
      )}
    </>
  )
}

import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { ExhibitionPublicToggle } from '@/components/admin/ExhibitionPublicToggle'
import { EXHIBITION_STATUS_LABEL } from '@/lib/types'
import type { Exhibition, ExhibitionStatus } from '@/lib/types'

const STATUS_ORDER: ExhibitionStatus[] = ['ongoing', 'upcoming', 'draft', 'ended']

const STATUS_BADGE: Record<ExhibitionStatus, string> = {
  ongoing:  'bg-green-50 text-green-700',
  upcoming: 'bg-blue-50 text-blue-700',
  draft:    'bg-neutral-100 text-neutral-500',
  ended:    'bg-neutral-100 text-neutral-400',
}

function formatDateRange(start: string | null, end: string | null) {
  if (!start && !end) return '—'
  const s = start ? start.slice(0, 10).replace(/-/g, '.') : ''
  const e = end   ? end.slice(0, 10).replace(/-/g, '.')   : ''
  if (s && e) return `${s} – ${e}`
  return s || e
}

export default async function ExhibitionsPage() {
  const supabase = createClient()

  const { data } = await supabase
    .from('exhibitions')
    .select('*, exhibition_artworks(count)')
    .order('start_date', { ascending: false })

  const exhibitions = (data ?? []) as unknown as (Exhibition & {
    exhibition_artworks: { count: number }[]
  })[]

  // 상태별 그룹
  const grouped = STATUS_ORDER.reduce<Record<ExhibitionStatus, typeof exhibitions>>(
    (acc, s) => ({ ...acc, [s]: [] }),
    {} as Record<ExhibitionStatus, typeof exhibitions>
  )
  for (const ex of exhibitions) {
    grouped[ex.status].push(ex)
  }

  const hasAny = exhibitions.length > 0

  return (
    <div>
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg font-medium text-neutral-800">전시 관리</h1>
          <p className="text-sm text-neutral-400 mt-0.5">총 {exhibitions.length}건</p>
        </div>
        <Link
          href="/admin/exhibitions/new"
          className="px-4 py-2 bg-neutral-800 text-white text-sm rounded-lg hover:bg-neutral-700 transition-colors"
        >
          + 전시 등록
        </Link>
      </div>

      {!hasAny && (
        <div className="py-20 text-center text-sm text-neutral-400">
          등록된 전시가 없습니다.
        </div>
      )}

      {/* 상태별 섹션 */}
      <div className="space-y-8">
        {STATUS_ORDER.map((status) => {
          const items = grouped[status]
          if (items.length === 0) return null
          return (
            <section key={status}>
              <h2 className="text-xs font-medium text-neutral-400 uppercase tracking-widest mb-3">
                {EXHIBITION_STATUS_LABEL[status].ko}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((ex) => {
                  const artworkCount = ex.exhibition_artworks[0]?.count ?? 0
                  return (
                    <div
                      key={ex.id}
                      className="bg-white border border-neutral-200 rounded-xl p-4 flex flex-col gap-3 hover:border-neutral-300 transition-colors"
                    >
                      {/* 상단: 상태 배지 + 공개 토글 */}
                      <div className="flex items-center justify-between">
                        <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${STATUS_BADGE[ex.status]}`}>
                          {EXHIBITION_STATUS_LABEL[ex.status].ko}
                        </span>
                        <ExhibitionPublicToggle id={ex.id} isPublic={ex.is_public} />
                      </div>

                      {/* 전시 정보 */}
                      <div className="flex-1 min-w-0">
                        <Link href={`/admin/exhibitions/${ex.id}`} className="group">
                          <h3 className="font-medium text-neutral-800 text-sm group-hover:text-neutral-600 transition-colors truncate">
                            {ex.title}
                          </h3>
                          {ex.title_en && (
                            <p className="text-xs text-neutral-400 truncate mt-0.5">{ex.title_en}</p>
                          )}
                        </Link>
                      </div>

                      {/* 장소 */}
                      {ex.venue && (
                        <p className="text-xs text-neutral-500 truncate">{ex.venue}</p>
                      )}

                      {/* 하단: 기간 + 작품 수 */}
                      <div className="flex items-center justify-between pt-1 border-t border-neutral-100">
                        <span className="text-[11px] text-neutral-400">
                          {formatDateRange(ex.start_date, ex.end_date)}
                        </span>
                        <span className="text-[11px] text-neutral-400">작품 {artworkCount}점</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}

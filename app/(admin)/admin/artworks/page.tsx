import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { ArtworkGrid } from './ArtworkGrid'
import type { Series } from '@/lib/types'

interface SearchParams {
  series?: string
  sold?: string
  q?: string
}

interface Props {
  searchParams: SearchParams
}

export default async function ArtworksPage({ searchParams }: Props) {
  const supabase = createClient()

  // 시리즈 목록 (필터용)
  const { data: seriesList } = await supabase
    .from('series')
    .select('id, name')
    .order('order_index')

  // 작품 쿼리 — 필터 적용
  let query = supabase
    .from('artworks')
    .select('*, series(id, name)', { count: 'exact' })
    .order('order_index', { ascending: true })

  if (searchParams.series) {
    query = query.eq('series_id', searchParams.series)
  }
  if (searchParams.sold === 'true') {
    query = query.eq('is_sold', true)
  } else if (searchParams.sold === 'false') {
    query = query.eq('is_sold', false)
  }
  if (searchParams.q) {
    query = query.ilike('title', `%${searchParams.q}%`)
  }

  const { data: artworks, count } = await query

  return (
    <div>
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg font-medium text-neutral-800">작품 관리</h1>
          <p className="text-sm text-neutral-400 mt-0.5">
            {count ?? 0}점
            {searchParams.q && ` · "${searchParams.q}" 검색 결과`}
          </p>
        </div>
        <Link
          href="/admin/artworks/new"
          className="px-4 py-2 bg-neutral-800 text-white text-sm rounded-lg hover:bg-neutral-700 transition-colors"
        >
          + 작품 등록
        </Link>
      </div>

      {/* 필터 + 검색 — Client Component */}
      <ArtworkGrid
        artworks={artworks ?? []}
        seriesList={(seriesList as Pick<Series, 'id' | 'name'>[]) ?? []}
        searchParams={searchParams}
      />
    </div>
  )
}

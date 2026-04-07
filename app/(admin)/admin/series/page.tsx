import { createClient } from '@/lib/supabase/server'
import { SeriesManager } from '@/components/admin/SeriesManager'
import type { Series } from '@/lib/types'

export default async function SeriesPage() {
  const supabase = createClient()

  const { data: raw } = await supabase
    .from('series')
    .select('*, artworks(count)')
    .order('order_index', { ascending: true })

  type RawRow = Series & { artworks: { count: number }[] }
  const seriesList = (raw as unknown as RawRow[] ?? []).map((s) => ({
    ...s,
    artworkCount: s.artworks[0]?.count ?? 0,
  }))

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-lg font-medium text-neutral-800">시리즈 관리</h1>
        <p className="text-sm text-neutral-400 mt-0.5">드래그하여 순서를 변경할 수 있습니다.</p>
      </div>

      <SeriesManager initialSeries={seriesList} />
    </div>
  )
}

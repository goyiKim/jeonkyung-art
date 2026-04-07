import { createClient } from '@/lib/supabase/server'
import { WorksClient } from '@/components/public/WorksClient'
import type { ArtworkWithSeries, Series } from '@/lib/types'

export const revalidate = 60

interface Props {
  searchParams: { series?: string; lang?: string }
}

export default async function WorksPage({ searchParams }: Props) {
  const supabase = createClient()

  // 전체 작품 (published 여부 무관하게 is_published=true인 것만 공개 — anon RLS 기준)
  const { data: rawArtworks } = await supabase
    .from('artworks')
    .select('*, series:series(id, name, name_en)')
    .eq('is_published', true)
    .order('order_index', { ascending: true })

  // 시리즈 목록 (필터 탭용)
  const { data: rawSeries } = await supabase
    .from('series')
    .select('id, name, name_en')
    .order('order_index', { ascending: true })

  const artworks = (rawArtworks ?? []) as unknown as ArtworkWithSeries[]
  const seriesList = (rawSeries ?? []) as Pick<Series, 'id' | 'name' | 'name_en'>[]

  const selectedSeries = searchParams.series ?? 'all'
  const initialLang = searchParams.lang === 'en' ? 'en' : 'ko'

  return (
    <WorksClient
      artworks={artworks}
      seriesList={seriesList}
      selectedSeries={selectedSeries}
      initialLang={initialLang as 'ko' | 'en'}
    />
  )
}

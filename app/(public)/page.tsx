import { createClient } from '@/lib/supabase/server'
import { WorksClient } from '@/components/public/WorksClient'
import type { ArtworkWithSeries, Series } from '@/lib/types'

export const revalidate = 60

interface Props {
  searchParams: { series?: string; lang?: string }
}

export default async function HomePage({ searchParams }: Props) {
  const supabase = createClient()

  const { data: rawArtworks } = await supabase
    .from('artworks')
    .select('*, series:series(id, name, name_en)')
    .eq('is_published', true)
    .order('order_index', { ascending: true })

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

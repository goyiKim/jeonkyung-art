import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { ExhibitionPageClient } from '@/components/public/ExhibitionPageClient'
import type { ExhibitionWithArtworkSeries } from '@/lib/types'

interface Props {
  params: { slug: string }
  searchParams: { lang?: string }
}

export const revalidate = 60

export async function generateMetadata({ params }: Props) {
  const supabase = createClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase.from('exhibitions') as any)
    .select('title, title_en, description, venue')
    .eq('slug', params.slug)
    .eq('is_public', true)
    .single()

  if (!data) return {}
  const row = data as { title: string; title_en: string | null; description: string | null; venue: string | null }
  return {
    title: `${row.title}${row.title_en ? ` — ${row.title_en}` : ''} | 전경`,
    description: row.description ?? `${row.venue ?? ''} 전시`,
  }
}

export default async function ExhibitionPublicPage({ params, searchParams }: Props) {
  const supabase = createClient()

  const { data } = await supabase
    .from('exhibitions')
    .select(`
      *,
      exhibition_artworks(
        *,
        artwork:artworks(
          *,
          series:series(id, name, name_en)
        )
      )
    `)
    .eq('slug', params.slug)
    .eq('is_public', true)
    .single()

  if (!data) notFound()

  const exhibition = data as unknown as ExhibitionWithArtworkSeries

  // display_order 순 정렬
  exhibition.exhibition_artworks = (exhibition.exhibition_artworks ?? []).sort(
    (a, b) => a.display_order - b.display_order
  )

  const initialLang = searchParams.lang === 'en' ? 'en' : 'ko'
  const kakaoUrl = process.env.NEXT_PUBLIC_KAKAO_CHANNEL_URL ?? '#'

  return (
    <ExhibitionPageClient
      exhibition={exhibition}
      initialLang={initialLang}
      kakaoUrl={kakaoUrl}
    />
  )
}

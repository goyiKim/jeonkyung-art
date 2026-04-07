import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { WorkDetailClient } from '@/components/public/WorkDetailClient'
import type { ArtworkWithSeries, Exhibition } from '@/lib/types'

export const revalidate = 60

interface Props {
  params: { id: string }
  searchParams: { lang?: string }
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const supabase = createClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any)
    .from('artworks')
    .select('title, title_en, image_url')
    .eq('id', params.id)
    .single()

  if (!data) return { title: 'Artwork' }

  const lang = searchParams.lang === 'en' ? 'en' : 'ko'
  const title = lang === 'en'
    ? (data.title_en?.trim() || data.title)
    : data.title

  return {
    title: `${title} — Jeon Kyung`,
    openGraph: {
      title: `${title} — Jeon Kyung`,
      images: data.image_url ? [{ url: data.image_url }] : [],
    },
  }
}

export default async function WorkDetailPage({ params, searchParams }: Props) {
  const supabase = createClient()

  // 작품 fetch (series 조인)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: rawArtwork } = await (supabase as any)
    .from('artworks')
    .select('*, series:series(id, name, name_en, description, description_en)')
    .eq('id', params.id)
    .eq('is_published', true)
    .single()

  if (!rawArtwork) notFound()

  const artwork = rawArtwork as unknown as ArtworkWithSeries

  // 이 작품이 포함된 전시 fetch
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: rawExhibitions } = await (supabase as any)
    .from('exhibition_artworks')
    .select('exhibition:exhibitions(id, slug, title, title_en, venue, start_date, end_date, status)')
    .eq('artwork_id', params.id)

  const exhibitions: Exhibition[] = (rawExhibitions ?? [])
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .map((row: any) => row.exhibition)
    .filter(Boolean)

  // 같은 시리즈 내 이전/다음 작품
  let prevArtwork: { id: string; title: string; title_en: string | null } | null = null
  let nextArtwork: { id: string; title: string; title_en: string | null } | null = null

  if (artwork.series_id) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: siblings } = await (supabase as any)
      .from('artworks')
      .select('id, title, title_en, order_index')
      .eq('series_id', artwork.series_id)
      .eq('is_published', true)
      .order('order_index', { ascending: true })

    if (siblings) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const idx = (siblings as any[]).findIndex((s: any) => s.id === params.id)
      if (idx > 0) prevArtwork = siblings[idx - 1]
      if (idx < siblings.length - 1) nextArtwork = siblings[idx + 1]
    }
  }

  const initialLang = searchParams.lang === 'en' ? 'en' : 'ko'
  const kakaoUrl = process.env.NEXT_PUBLIC_KAKAO_CHANNEL_URL ?? '#'

  return (
    <WorkDetailClient
      artwork={artwork}
      exhibitions={exhibitions}
      prevArtwork={prevArtwork}
      nextArtwork={nextArtwork}
      initialLang={initialLang as 'ko' | 'en'}
      kakaoUrl={kakaoUrl}
    />
  )
}

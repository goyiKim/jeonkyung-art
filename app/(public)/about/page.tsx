import type { Metadata } from 'next'
import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { AboutClient } from '@/components/public/AboutClient'
import { parseAwards } from '@/lib/types'
import type { Award, Exhibition } from '@/lib/types'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'About — Jeon Kyung',
  description: '전경 작가 소개 및 작가 노트',
}

interface Props {
  searchParams: { lang?: string }
}

export default async function AboutPage({ searchParams }: Props) {
  const supabase = createClient()

  // 전체 작품의 awards 수집
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: artworks } = await (supabase as any)
    .from('artworks')
    .select('awards')

  const seen = new Set<string>()
  const allAwards: Award[] = []

  for (const aw of artworks ?? []) {
    for (const award of parseAwards(aw.awards as unknown)) {
      const key = `${award.year}__${award.title}`
      if (!seen.has(key)) {
        seen.add(key)
        allAwards.push(award)
      }
    }
  }
  allAwards.sort((a, b) => b.year - a.year)

  // 전시 이력 (공개된 전시 전체)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: rawExhibitions } = await (supabase as any)
    .from('exhibitions')
    .select('id, slug, title, title_en, venue, venue_en, start_date, end_date, status, is_public')
    .eq('is_public', true)
    .order('start_date', { ascending: false })

  const exhibitions = (rawExhibitions ?? []) as Exhibition[]
  const initialLang = searchParams.lang === 'en' ? 'en' : 'ko'

  return (
    <Suspense>
      <AboutClient
        awards={allAwards}
        exhibitions={exhibitions}
        initialLang={initialLang as 'ko' | 'en'}
      />
    </Suspense>
  )
}

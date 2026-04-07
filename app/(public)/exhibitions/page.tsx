import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { ExhibitionsClient } from '@/components/public/ExhibitionsClient'
import type { Exhibition } from '@/lib/types'

export const revalidate = 60

export const metadata: Metadata = {
  title: '전시 — Jeon Kyung',
  description: '전경의 전시 아카이브',
}

interface Props {
  searchParams: { lang?: string }
}

export default async function ExhibitionsPage({ searchParams }: Props) {
  const supabase = createClient()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: raw } = await (supabase as any)
    .from('exhibitions')
    .select('*, exhibition_artworks(count)')
    .eq('is_public', true)
    .order('start_date', { ascending: false })

  const exhibitions = (raw ?? []) as unknown as (Exhibition & { exhibition_artworks: { count: number }[] })[]

  // 날짜 기준 자동 분류
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const ongoing: typeof exhibitions = []
  const upcoming: typeof exhibitions = []
  const ended: typeof exhibitions = []

  for (const ex of exhibitions) {
    const start = ex.start_date ? new Date(ex.start_date) : null
    const end = ex.end_date ? new Date(ex.end_date) : null

    if (start && start > today) {
      upcoming.push(ex)
    } else if (end && end < today) {
      ended.push(ex)
    } else {
      ongoing.push(ex)
    }
  }

  // 예정은 시작일 오름차순
  upcoming.sort((a, b) =>
    (a.start_date ?? '').localeCompare(b.start_date ?? '')
  )

  const initialLang = searchParams.lang === 'en' ? 'en' : 'ko'

  return (
    <ExhibitionsClient
      ongoing={ongoing}
      upcoming={upcoming}
      ended={ended}
      initialLang={initialLang as 'ko' | 'en'}
    />
  )
}

import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

export default async function AdminDashboardPage() {
  const supabase = createClient()

  const [
    { count: totalArtworks },
    { count: publishedArtworks },
    { count: totalExhibitions },
    { count: ongoingExhibitions },
    { count: totalSeries },
  ] = await Promise.all([
    supabase.from('artworks').select('*', { count: 'exact', head: true }),
    supabase.from('artworks').select('*', { count: 'exact', head: true }).eq('is_published', true),
    supabase.from('exhibitions').select('*', { count: 'exact', head: true }),
    supabase.from('exhibitions').select('*', { count: 'exact', head: true }).eq('status', 'ongoing'),
    supabase.from('series').select('*', { count: 'exact', head: true }),
  ])

  const statCards = [
    {
      label: '전체 작품',
      value: totalArtworks ?? 0,
      sub: `공개 ${publishedArtworks ?? 0}점`,
      href: '/admin/artworks',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      label: '전체 전시',
      value: totalExhibitions ?? 0,
      sub: ongoingExhibitions ? `진행중 ${ongoingExhibitions}개` : '진행중 없음',
      href: '/admin/exhibitions',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
    },
    {
      label: '시리즈',
      value: totalSeries ?? 0,
      sub: '전체 시리즈',
      href: '/admin/series',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      ),
    },
  ]

  const quickActions = [
    { label: '작품 등록', href: '/admin/artworks/new' },
    { label: '전시 등록', href: '/admin/exhibitions/new' },
  ]

  return (
    <div className="max-w-3xl">
      <div className="mb-8">
        <h1 className="text-lg font-medium text-neutral-800">대시보드</h1>
        <p className="text-sm text-neutral-400 mt-0.5">전경 작품 관리 시스템</p>
      </div>

      {/* 통계 카드 */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {statCards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="bg-white rounded-xl border border-neutral-200 p-5 hover:border-neutral-400 hover:shadow-sm transition-all group"
          >
            <div className="flex items-start justify-between mb-3">
              <span className="text-neutral-300 group-hover:text-neutral-500 transition-colors">
                {card.icon}
              </span>
            </div>
            <p className="text-3xl font-light text-neutral-800 tabular-nums">{card.value}</p>
            <p className="text-sm text-neutral-500 mt-0.5">{card.label}</p>
            <p className="text-xs text-neutral-400 mt-1">{card.sub}</p>
          </Link>
        ))}
      </div>

      {/* 빠른 실행 */}
      <div>
        <h2 className="text-xs font-medium text-neutral-400 uppercase tracking-widest mb-3">
          빠른 실행
        </h2>
        <div className="flex gap-2">
          {quickActions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="px-4 py-2 bg-neutral-800 text-white text-sm rounded-lg hover:bg-neutral-700 transition-colors"
            >
              + {action.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

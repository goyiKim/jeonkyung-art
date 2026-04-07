import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ExhibitionForm } from '@/components/admin/ExhibitionForm'
import { QRCodePanel } from '@/components/admin/QRCodePanel'
import { ExhibitionArtworkManager } from '@/components/admin/ExhibitionArtworkManager'
import { EXHIBITION_STATUS_LABEL } from '@/lib/types'
import type { Exhibition, Artwork, ExhibitionArtworkWithArtwork } from '@/lib/types'

interface Props {
  params: { id: string }
}

export default async function ExhibitionDetailPage({ params }: Props) {
  const supabase = createClient()

  // 전시 + 배정 작품 (display_order 순)
  const { data: rawEx } = await supabase
    .from('exhibitions')
    .select('*, exhibition_artworks(*, artwork:artworks(*))')
    .eq('id', params.id)
    .single()

  if (!rawEx) notFound()

  const ex = rawEx as unknown as Exhibition & {
    exhibition_artworks: ExhibitionArtworkWithArtwork[]
  }

  // 배정된 작품을 display_order 순으로 정렬
  const assignedArtworks: Artwork[] = (ex.exhibition_artworks ?? [])
    .sort((a, b) => a.display_order - b.display_order)
    .map((ea) => ea.artwork)

  // 전체 작품 목록
  const { data: allRaw } = await supabase
    .from('artworks')
    .select('id, title, title_en, year, image_url, thumbnail_url, is_sold, is_published, medium, medium_en, width, height, price, price_visible, description, description_en, series_id, order_index, awards, created_at, updated_at')
    .order('order_index', { ascending: true })

  const allArtworks = (allRaw ?? []) as unknown as Artwork[]

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? ''

  return (
    <div className="max-w-4xl space-y-8">

      {/* 헤더 */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link href="/admin/exhibitions" className="text-xs text-neutral-400 hover:text-neutral-600 transition-colors">
              ← 전시 목록
            </Link>
          </div>
          <h1 className="text-lg font-medium text-neutral-800">{ex.title}</h1>
          {ex.title_en && <p className="text-sm text-neutral-400 mt-0.5">{ex.title_en}</p>}
          <div className="flex items-center gap-2 mt-2">
            <span className="text-xs px-2 py-0.5 bg-neutral-100 text-neutral-500 rounded-full">
              {EXHIBITION_STATUS_LABEL[ex.status].ko}
            </span>
            {ex.is_public && (
              <span className="text-xs px-2 py-0.5 bg-green-50 text-green-600 rounded-full">공개중</span>
            )}
          </div>
        </div>
        {ex.is_public && (
          <a
            href={`/exhibition/${ex.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 text-xs border border-neutral-200 rounded-lg text-neutral-600 hover:border-neutral-400 transition-colors shrink-0"
          >
            공개 페이지 보기 ↗
          </a>
        )}
      </div>

      {/* ── 섹션 1: 전시 정보 수정 ────────────────────────────────────────── */}
      <section>
        <h2 className="text-xs font-medium text-neutral-400 uppercase tracking-widest mb-4">전시 정보</h2>
        <div className="bg-white border border-neutral-200 rounded-xl p-6">
          <ExhibitionForm exhibition={ex} />
        </div>
      </section>

      {/* ── 섹션 2: QR 코드 ──────────────────────────────────────────────── */}
      <section>
        <h2 className="text-xs font-medium text-neutral-400 uppercase tracking-widest mb-4">QR 코드</h2>
        <QRCodePanel
          exhibitionId={ex.id}
          slug={ex.slug}
          siteUrl={siteUrl}
          existingQrUrl={ex.qr_url}
        />
      </section>

      {/* ── 섹션 3: 출품 작품 관리 ───────────────────────────────────────── */}
      <section>
        <h2 className="text-xs font-medium text-neutral-400 uppercase tracking-widest mb-4">출품 작품</h2>
        <ExhibitionArtworkManager
          exhibitionId={ex.id}
          allArtworks={allArtworks}
          assignedArtworks={assignedArtworks}
        />
      </section>

    </div>
  )
}

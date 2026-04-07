import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { ArtworkForm } from '@/components/admin/ArtworkForm'
import { ArtworkQRSection } from '@/components/admin/ArtworkQRModal'
import type { Artwork, Series } from '@/lib/types'
import { parseAwards } from '@/lib/types'


interface Props {
  params: { id: string }
}

export default async function EditArtworkPage({ params }: Props) {
  const supabase = createClient()

  const [
    { data: rawArtwork },
    { data: rawSeries },
    { data: rawExhibitions },
    { data: rawLinks },
  ] = await Promise.all([
    supabase.from('artworks').select('*').eq('id', params.id).single(),
    supabase.from('series').select('*').order('order_index'),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any).from('exhibitions').select('id, title, title_en, slug, start_date, end_date').order('start_date', { ascending: false }),
    supabase.from('exhibition_artworks').select('exhibition_id').eq('artwork_id', params.id),
  ])

  if (!rawArtwork) notFound()

  const raw = rawArtwork as Omit<Artwork, 'awards'> & { awards: unknown }
  const artwork: Artwork = { ...raw, awards: parseAwards(raw.awards) }

  const artworkExhibitionIds = (rawLinks ?? []).map((r: { exhibition_id: string }) => r.exhibition_id)

  return (
    <div className="max-w-4xl">
      <div className="mb-6">
        <h1 className="text-lg font-medium text-neutral-800">작품 수정</h1>
        <p className="text-sm text-neutral-400 mt-0.5">{artwork.title}</p>
      </div>

      <ArtworkForm
        artwork={artwork}
        seriesList={(rawSeries as Series[]) ?? []}
        exhibitionsList={rawExhibitions ?? []}
        artworkExhibitionIds={artworkExhibitionIds}
      />

      {/* QR 섹션 */}
      <div className="max-w-4xl mt-2">
        <ArtworkQRSection artwork={artwork} />
      </div>
    </div>
  )
}

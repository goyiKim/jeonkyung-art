import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { ArtworkForm } from '@/components/admin/ArtworkForm'
import type { Artwork, Series } from '@/lib/types'
import { parseAwards } from '@/lib/types'

interface Props {
  params: { id: string }
}

export default async function EditArtworkPage({ params }: Props) {
  const supabase = createClient()

  const [{ data: rawArtwork }, { data: seriesList }] = await Promise.all([
    supabase.from('artworks').select('*').eq('id', params.id).single(),
    supabase.from('series').select('*').order('order_index'),
  ])

  if (!rawArtwork) notFound()

  // awards: Json → Award[] 변환
  const raw = rawArtwork as Omit<Artwork, 'awards'> & { awards: unknown }
  const artwork: Artwork = {
    ...raw,
    awards: parseAwards(raw.awards),
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-6">
        <h1 className="text-lg font-medium text-neutral-800">작품 수정</h1>
        <p className="text-sm text-neutral-400 mt-0.5">{artwork.title}</p>
      </div>

      <ArtworkForm
        artwork={artwork}
        seriesList={(seriesList as Series[]) ?? []}
      />
    </div>
  )
}

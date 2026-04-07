import { createClient } from '@/lib/supabase/server'
import { ArtworkForm } from '@/components/admin/ArtworkForm'
import type { Series } from '@/lib/types'

export default async function NewArtworkPage() {
  const supabase = createClient()

  const { data: seriesList } = await supabase
    .from('series')
    .select('*')
    .order('order_index')

  return (
    <div className="max-w-4xl">
      <div className="mb-6">
        <h1 className="text-lg font-medium text-neutral-800">작품 등록</h1>
        <p className="text-sm text-neutral-400 mt-0.5">새 작품을 등록합니다.</p>
      </div>

      <ArtworkForm seriesList={(seriesList as Series[]) ?? []} />
    </div>
  )
}

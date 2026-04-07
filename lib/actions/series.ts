'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { SeriesInsert, SeriesUpdate } from '@/lib/types'

async function getAuthUser() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')
  return { supabase, user }
}

// ─── 생성 (반환값 포함, 인라인 UI용) ─────────────────────────────────────────

export async function createSeriesAndReturn(name: string, nameEn: string) {
  const { supabase } = await getAuthUser()

  const payload: SeriesInsert = {
    name: name.trim(),
    name_en: nameEn.trim() || null,
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.from('series') as any)
    .insert(payload)
    .select('id, name, name_en, order_index')
    .single()
  if (error) throw new Error(error.message)

  revalidatePath('/admin/series')
  revalidatePath('/admin/artworks')
  return data as { id: string; name: string; name_en: string | null; order_index: number }
}

// ─── 생성 ─────────────────────────────────────────────────────────────────────

export async function createSeries(formData: FormData) {
  const { supabase } = await getAuthUser()

  const payload: SeriesInsert = {
    name:           (formData.get('name') as string).trim(),
    name_en:        (formData.get('name_en') as string)?.trim() || null,
    description:    (formData.get('description') as string)?.trim() || null,
    description_en: (formData.get('description_en') as string)?.trim() || null,
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('series') as any).insert(payload)
  if (error) throw new Error(error.message)

  revalidatePath('/admin/series')
}

// ─── 수정 ─────────────────────────────────────────────────────────────────────

export async function updateSeries(id: string, formData: FormData) {
  const { supabase } = await getAuthUser()

  const payload: SeriesUpdate = {
    name:           (formData.get('name') as string).trim(),
    name_en:        (formData.get('name_en') as string)?.trim() || null,
    description:    (formData.get('description') as string)?.trim() || null,
    description_en: (formData.get('description_en') as string)?.trim() || null,
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('series') as any).update(payload).eq('id', id)
  if (error) throw new Error(error.message)

  revalidatePath('/admin/series')
}

// ─── 삭제 (작품은 series_id → null) ──────────────────────────────────────────

export async function deleteSeries(id: string) {
  const { supabase } = await getAuthUser()

  const { error } = await supabase.from('series').delete().eq('id', id)
  if (error) throw new Error(error.message)

  revalidatePath('/admin/series')
  revalidatePath('/admin/artworks')
}

// ─── 순서 일괄 업데이트 ───────────────────────────────────────────────────────

export async function reorderSeries(orderedIds: string[]) {
  const { supabase } = await getAuthUser()

  // 각 id에 index 순서 부여 (병렬)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any
  await Promise.all(
    orderedIds.map((id, index) =>
      db.from('series').update({ order_index: index }).eq('id', id)
    )
  )

  revalidatePath('/admin/series')
}

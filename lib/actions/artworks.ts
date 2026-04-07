'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import type { ArtworkInsert, ArtworkUpdate, Award, Json } from '@/lib/types'

// ─── 유틸 ─────────────────────────────────────────────────────────────────────

function parseAwardsFromForm(formData: FormData): Award[] {
  const awards: Award[] = []
  let i = 0
  while (formData.get(`award_title_${i}`) !== null) {
    const title = formData.get(`award_title_${i}`) as string
    if (title.trim()) {
      awards.push({
        title: title.trim(),
        title_en: (formData.get(`award_title_en_${i}`) as string)?.trim() || undefined,
        year: Number(formData.get(`award_year_${i}`)) || new Date().getFullYear(),
        organization: (formData.get(`award_organization_${i}`) as string)?.trim() ?? '',
      })
    }
    i++
  }
  return awards
}

// ─── QR URL 저장 ──────────────────────────────────────────────────────────────

export async function saveArtworkQrUrl(id: string, qrUrl: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('artworks') as any)
    .update({ qr_url: qrUrl })
    .eq('id', id)
  if (error) throw new Error((error as { message: string }).message)

  revalidatePath(`/admin/artworks/${id}`)
}

// ─── 전시 배정 저장 (artwork 기준, 전체 교체) ────────────────────────────────

export async function saveArtworkExhibitionLinks(
  artworkId: string,
  exhibitionIds: string[],
) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  // 기존 배정 삭제
  const { error: delErr } = await supabase
    .from('exhibition_artworks')
    .delete()
    .eq('artwork_id', artworkId)
  if (delErr) throw new Error(delErr.message)

  if (exhibitionIds.length === 0) return

  const rows = exhibitionIds.map((exhibition_id, index) => ({
    exhibition_id,
    artwork_id: artworkId,
    display_order: index,
  }))
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error: insErr } = await (supabase.from('exhibition_artworks') as any).insert(rows)
  if (insErr) throw new Error(insErr.message)
}

// ─── 작품 생성 ────────────────────────────────────────────────────────────────

export async function createArtwork(formData: FormData) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const payload: ArtworkInsert = {
    title:          (formData.get('title') as string).trim(),
    title_en:       (formData.get('title_en') as string)?.trim() || null,
    series_id:      (formData.get('series_id') as string) || null,
    year:           formData.get('year') ? Number(formData.get('year')) : null,
    width:          formData.get('width') ? Number(formData.get('width')) : null,
    height:         formData.get('height') ? Number(formData.get('height')) : null,
    medium:         (formData.get('medium') as string)?.trim() || 'Oil on canvas',
    medium_en:      (formData.get('medium_en') as string)?.trim() || null,
    price:          formData.get('price') ? Number(formData.get('price')) : null,
    price_visible:  formData.get('price_visible') === 'true',
    description:    (formData.get('description') as string)?.trim() || null,
    description_en: (formData.get('description_en') as string)?.trim() || null,
    image_url:      (formData.get('image_url') as string) || null,
    thumbnail_url:  (formData.get('thumbnail_url') as string) || null,
    is_sold:        formData.get('is_sold') === 'true',
    is_published:   formData.get('is_published') === 'true',
    awards:         parseAwardsFromForm(formData) as unknown as Json,
  }

  // typed client에서 custom Database 타입이 artworks를 never로 추론하는 한계 — any 캐스트 필요
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const result = await (supabase.from('artworks') as any).insert(payload).select('id').single()
  if (result.error) throw new Error(result.error.message)

  // 전시 배정 저장
  const exhibitionIds = formData.getAll('exhibition_id') as string[]
  if (exhibitionIds.length > 0) {
    await saveArtworkExhibitionLinks(result.data.id, exhibitionIds)
  }

  revalidatePath('/admin/artworks')
  redirect(`/admin/artworks/${result.data.id}`)
}

// ─── 작품 수정 ────────────────────────────────────────────────────────────────

export async function updateArtwork(id: string, formData: FormData) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const payload: ArtworkUpdate = {
    title:          (formData.get('title') as string).trim(),
    title_en:       (formData.get('title_en') as string)?.trim() || null,
    series_id:      (formData.get('series_id') as string) || null,
    year:           formData.get('year') ? Number(formData.get('year')) : null,
    width:          formData.get('width') ? Number(formData.get('width')) : null,
    height:         formData.get('height') ? Number(formData.get('height')) : null,
    medium:         (formData.get('medium') as string)?.trim() || 'Oil on canvas',
    medium_en:      (formData.get('medium_en') as string)?.trim() || null,
    price:          formData.get('price') ? Number(formData.get('price')) : null,
    price_visible:  formData.get('price_visible') === 'true',
    description:    (formData.get('description') as string)?.trim() || null,
    description_en: (formData.get('description_en') as string)?.trim() || null,
    image_url:      (formData.get('image_url') as string) || null,
    thumbnail_url:  (formData.get('thumbnail_url') as string) || null,
    is_sold:        formData.get('is_sold') === 'true',
    is_published:   formData.get('is_published') === 'true',
    awards:         parseAwardsFromForm(formData) as unknown as Json,
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('artworks') as any).update(payload).eq('id', id)
  if (error) throw new Error(error.message)

  // 전시 배정 저장 (전체 교체)
  const exhibitionIds = formData.getAll('exhibition_id') as string[]
  await saveArtworkExhibitionLinks(id, exhibitionIds)

  revalidatePath('/admin/artworks')
  revalidatePath(`/admin/artworks/${id}`)
  revalidatePath('/')
}

// ─── 작품 삭제 ────────────────────────────────────────────────────────────────

export async function deleteArtwork(id: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  // Storage 이미지 삭제
  const admin = createAdminClient()
  const { data: files } = await admin.storage.from('artworks').list(id)
  if (files && files.length > 0) {
    await admin.storage.from('artworks').remove(files.map((f) => `${id}/${f.name}`))
  }

  const { error } = await supabase.from('artworks').delete().eq('id', id)
  if (error) throw new Error(error.message)

  revalidatePath('/admin/artworks')
  revalidatePath('/')
  redirect('/admin/artworks')
}

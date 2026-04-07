'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import type { ExhibitionInsert, ExhibitionUpdate, ExhibitionStatus } from '@/lib/types'

async function getAuthUser() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')
  return { supabase, user }
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9가-힣\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
}

// ─── 전시 인라인 생성 (반환값 포함) ──────────────────────────────────────────

interface InlineExhibitionData {
  title: string
  title_en?: string
  venue?: string
  start_date?: string
  end_date?: string
  slug?: string
}

export async function createExhibitionAndReturn(data: InlineExhibitionData) {
  const { supabase } = await getAuthUser()

  const slug = data.slug?.trim() || slugify(data.title)
  const payload: ExhibitionInsert = {
    slug,
    title: data.title.trim(),
    title_en: data.title_en?.trim() || null,
    venue: data.venue?.trim() || null,
    start_date: data.start_date || null,
    end_date: data.end_date || null,
    status: 'draft',
    is_public: false,
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: created, error } = await (supabase.from('exhibitions') as any)
    .insert(payload)
    .select('id, title, title_en, slug')
    .single()
  if (error) throw new Error(error.message)

  revalidatePath('/admin/exhibitions')
  return created as { id: string; title: string; title_en: string | null; slug: string }
}

// ─── 생성 ─────────────────────────────────────────────────────────────────────

export async function createExhibition(formData: FormData) {
  const { supabase } = await getAuthUser()

  const slug = (formData.get('slug') as string)?.trim() || slugify(formData.get('title') as string)

  const payload: ExhibitionInsert = {
    slug,
    title:          (formData.get('title') as string).trim(),
    title_en:       (formData.get('title_en') as string)?.trim() || null,
    venue:          (formData.get('venue') as string)?.trim() || null,
    venue_en:       (formData.get('venue_en') as string)?.trim() || null,
    address:        (formData.get('address') as string)?.trim() || null,
    start_date:     (formData.get('start_date') as string) || null,
    end_date:       (formData.get('end_date') as string) || null,
    description:    (formData.get('description') as string)?.trim() || null,
    description_en: (formData.get('description_en') as string)?.trim() || null,
    status:         (formData.get('status') as ExhibitionStatus) || 'draft',
    is_public:      formData.get('is_public') === 'true',
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const result = await (supabase.from('exhibitions') as any).insert(payload).select('id').single()
  if (result.error) throw new Error(result.error.message)

  revalidatePath('/admin/exhibitions')
  redirect(`/admin/exhibitions/${result.data.id}`)
}

// ─── 수정 ─────────────────────────────────────────────────────────────────────

export async function updateExhibition(id: string, formData: FormData) {
  const { supabase } = await getAuthUser()

  const payload: ExhibitionUpdate = {
    slug:           (formData.get('slug') as string)?.trim() || undefined,
    title:          (formData.get('title') as string).trim(),
    title_en:       (formData.get('title_en') as string)?.trim() || null,
    venue:          (formData.get('venue') as string)?.trim() || null,
    venue_en:       (formData.get('venue_en') as string)?.trim() || null,
    address:        (formData.get('address') as string)?.trim() || null,
    start_date:     (formData.get('start_date') as string) || null,
    end_date:       (formData.get('end_date') as string) || null,
    description:    (formData.get('description') as string)?.trim() || null,
    description_en: (formData.get('description_en') as string)?.trim() || null,
    status:         (formData.get('status') as ExhibitionStatus) || 'draft',
    is_public:      formData.get('is_public') === 'true',
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('exhibitions') as any).update(payload).eq('id', id)
  if (error) throw new Error(error.message)

  revalidatePath('/admin/exhibitions')
  revalidatePath(`/admin/exhibitions/${id}`)
  revalidatePath('/')
}

// ─── 삭제 ─────────────────────────────────────────────────────────────────────

export async function deleteExhibition(id: string) {
  const { supabase } = await getAuthUser()

  // exhibition_artworks는 ON DELETE CASCADE로 자동 삭제
  const { error } = await supabase.from('exhibitions').delete().eq('id', id)
  if (error) throw new Error(error.message)

  revalidatePath('/admin/exhibitions')
  redirect('/admin/exhibitions')
}

// ─── 공개 여부 토글 ───────────────────────────────────────────────────────────

export async function toggleExhibitionPublic(id: string, isPublic: boolean) {
  const { supabase } = await getAuthUser()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('exhibitions') as any)
    .update({ is_public: isPublic })
    .eq('id', id)
  if (error) throw new Error((error as { message: string }).message)

  revalidatePath('/admin/exhibitions')
  revalidatePath(`/admin/exhibitions/${id}`)
}

// ─── QR URL 저장 ──────────────────────────────────────────────────────────────

export async function saveExhibitionQrUrl(id: string, qrUrl: string) {
  const { supabase } = await getAuthUser()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('exhibitions') as any)
    .update({ qr_url: qrUrl })
    .eq('id', id)
  if (error) throw new Error((error as { message: string }).message)

  revalidatePath(`/admin/exhibitions/${id}`)
}

// ─── 전시 작품 배정 (전체 교체) ───────────────────────────────────────────────

export async function saveExhibitionArtworks(
  exhibitionId: string,
  artworkIds: string[]      // display_order = index 순서
) {
  const { supabase } = await getAuthUser()

  // 기존 배정 전체 삭제
  const { error: delError } = await supabase
    .from('exhibition_artworks')
    .delete()
    .eq('exhibition_id', exhibitionId)
  if (delError) throw new Error(delError.message)

  if (artworkIds.length === 0) {
    revalidatePath(`/admin/exhibitions/${exhibitionId}`)
    return
  }

  const rows = artworkIds.map((artwork_id, index) => ({
    exhibition_id: exhibitionId,
    artwork_id,
    display_order: index,
  }))

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error: insError } = await (supabase.from('exhibition_artworks') as any).insert(rows)
  if (insError) throw new Error(insError.message)

  revalidatePath(`/admin/exhibitions/${exhibitionId}`)
  revalidatePath('/')
}

'use server'

import { createClient } from '@/lib/supabase/server'
import { uploadFile } from '@/lib/supabase/admin'

export async function uploadArtworkImage(formData: FormData): Promise<string> {
  // 인증 확인
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const file = formData.get('file') as File | null
  const artworkId = formData.get('artworkId') as string | null

  if (!file || !artworkId) throw new Error('파일 또는 artworkId가 없습니다.')
  if (!file.type.startsWith('image/')) throw new Error('이미지 파일만 업로드 가능합니다.')
  if (file.size > 20 * 1024 * 1024) throw new Error('파일 크기는 20MB 이하여야 합니다.')

  const ext = file.name.split('.').pop()?.toLowerCase() ?? 'jpg'
  const path = `${artworkId}/${Date.now()}.${ext}`

  // admin 클라이언트로 업로드 (RLS 우회)
  const publicUrl = await uploadFile('artworks', path, file, file.type)
  return publicUrl
}

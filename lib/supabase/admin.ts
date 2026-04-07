/**
 * 관리자(Service Role)용 Supabase 클라이언트
 *
 * ⛔  절대 클라이언트(브라우저)에서 import하지 말 것
 *     — service role key는 RLS를 우회하므로 노출 시 보안 사고 발생
 *
 * ✅  사용 가능한 위치:
 *     - Server Action ('use server')
 *     - Route Handler (app/api/** /route.ts)
 *     - 서버 전용 유틸 함수 (server-only 패키지 권장)
 *
 * 주요 용도:
 *     - Storage 서명 URL 생성
 *     - 관리자 전용 벌크 작업 (RLS 우회 필요 시)
 *     - QR 코드 이미지 업로드 후 공개 URL 기록
 */

import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/lib/types'

// 모듈 수준 싱글턴 — 서버 프로세스 내에서 재사용
let adminClient: ReturnType<typeof createSupabaseClient<Database>> | null = null

export function createAdminClient() {
  if (adminClient) return adminClient

  const url  = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key  = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !key) {
    throw new Error(
      '[supabase/admin] NEXT_PUBLIC_SUPABASE_URL 또는 SUPABASE_SERVICE_ROLE_KEY 환경변수가 없습니다.'
    )
  }

  adminClient = createSupabaseClient<Database>(url, key, {
    auth: {
      // 서버 전용 클라이언트는 세션 유지 불필요
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  })

  return adminClient
}

// ─── 편의 헬퍼 ────────────────────────────────────────────────────────────────

/**
 * Storage에 파일을 업로드하고 공개 URL을 반환
 *
 * @param bucket  버킷 이름 (예: 'artworks')
 * @param path    저장 경로 (예: 'thumbnails/uuid.webp')
 * @param file    업로드할 파일 (Buffer | Blob | File)
 * @param contentType  MIME 타입 (예: 'image/webp')
 */
export async function uploadFile(
  bucket: string,
  path: string,
  file: Buffer | Blob | File,
  contentType: string
): Promise<string> {
  const supabase = createAdminClient()

  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, file, { contentType, upsert: true })

  if (error) throw new Error(`[uploadFile] ${error.message}`)

  const { data } = supabase.storage.from(bucket).getPublicUrl(path)
  return data.publicUrl
}

/**
 * Storage에서 파일 삭제
 *
 * @param bucket  버킷 이름
 * @param paths   삭제할 경로 배열
 */
export async function deleteFiles(bucket: string, paths: string[]): Promise<void> {
  if (paths.length === 0) return
  const supabase = createAdminClient()

  const { error } = await supabase.storage.from(bucket).remove(paths)
  if (error) throw new Error(`[deleteFiles] ${error.message}`)
}

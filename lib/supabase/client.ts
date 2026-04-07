/**
 * 브라우저(클라이언트 컴포넌트)용 Supabase 클라이언트
 *
 * - 'use client' 컴포넌트나 커스텀 훅 내부에서 사용
 * - anon key 기반 — RLS가 적용됨
 * - 호출마다 새 인스턴스를 반환하지 않도록 내부적으로 싱글턴 처리됨
 *   (@supabase/ssr의 createBrowserClient가 보장)
 */

import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@/lib/types'

export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

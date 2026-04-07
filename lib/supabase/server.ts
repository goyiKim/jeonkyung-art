/**
 * 서버(Server Component / Route Handler / Server Action)용 Supabase 클라이언트
 *
 * - 'use server' 또는 async Server Component에서만 사용
 * - anon key 기반 — RLS가 적용됨
 * - cookies()를 통해 세션을 읽고 middleware가 토큰을 갱신함
 *
 * ⚠️  Server Component에서 cookies().set()이 불가하므로
 *     세션 갱신은 반드시 middleware.ts에서 처리해야 함
 */

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from '@/lib/types'

export function createClient() {
  const cookieStore = cookies()

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Server Component에서는 쿠키 쓰기 불가
            // middleware.ts가 대신 세션 토큰을 갱신함
          }
        },
      },
    }
  )
}

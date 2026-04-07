import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  /**
   * supabaseResponse를 직접 수정하지 않고 항상 새로 교체해야 한다.
   * @supabase/ssr 가이드: setAll 내부에서 NextResponse.next({ request })로 교체 후 쿠키 설정.
   * 이 패턴이 세션 토큰 자동 갱신(refresh token rotation)에 필수.
   */
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          // 1) request 쿠키 업데이트 (이후 미들웨어 체인용)
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          // 2) 새 response 생성 후 쿠키 set
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // ⚠️ getUser()는 매 요청마다 Supabase Auth 서버와 통신해 토큰을 검증/갱신한다.
  //    getSession()은 로컬 쿠키만 읽어 위조 가능하므로 사용하지 않는다.
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl

  // ── 보호 경로: /admin/* (단, /admin/login 제외) ─────────────────────────
  const isAdminRoute = pathname.startsWith('/admin')
  const isLoginPage  = pathname === '/admin/login'

  if (isAdminRoute && !isLoginPage && !user) {
    const loginUrl = request.nextUrl.clone()
    loginUrl.pathname = '/admin/login'
    // 로그인 후 원래 경로로 돌아오기 위해 returnTo 파라미터 추가
    loginUrl.searchParams.set('returnTo', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // ── 이미 로그인된 상태에서 /admin/login 접근 → 대시보드로 ──────────────
  if (isLoginPage && user) {
    const dashboardUrl = request.nextUrl.clone()
    dashboardUrl.pathname = '/admin'
    return NextResponse.redirect(dashboardUrl)
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    /*
     * 아래 경로 제외 후 모든 경로에 미들웨어 적용:
     *   _next/static  — 정적 에셋
     *   _next/image   — 이미지 최적화
     *   favicon.ico   — 파비콘
     *   이미지 확장자  — svg, png, jpg, jpeg, gif, webp
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}

import { Suspense } from 'react'
import { LoginForm } from './LoginForm'

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">

        {/* 헤더 */}
        <div className="text-center mb-8">
          <p className="text-[10px] tracking-[0.3em] text-neutral-400 uppercase mb-2">
            Jeon Kyung Art
          </p>
          <h1 className="text-2xl font-light text-neutral-800 tracking-wide">전경</h1>
          <p className="text-xs text-neutral-400 mt-1">관리자 로그인</p>
        </div>

        {/* useSearchParams를 쓰는 부분만 Suspense로 감쌈 */}
        <Suspense fallback={<LoginFormSkeleton />}>
          <LoginForm />
        </Suspense>

      </div>
    </div>
  )
}

function LoginFormSkeleton() {
  return (
    <div className="bg-white border border-neutral-200 rounded-xl p-7 space-y-5 shadow-sm animate-pulse">
      <div className="space-y-1.5">
        <div className="h-3 w-12 bg-neutral-100 rounded" />
        <div className="h-10 bg-neutral-100 rounded-lg" />
      </div>
      <div className="space-y-1.5">
        <div className="h-3 w-16 bg-neutral-100 rounded" />
        <div className="h-10 bg-neutral-100 rounded-lg" />
      </div>
      <div className="h-10 bg-neutral-100 rounded-lg" />
    </div>
  )
}

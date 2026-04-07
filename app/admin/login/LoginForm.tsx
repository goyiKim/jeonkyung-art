'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

function translateError(message: string): string {
  if (message.includes('Invalid login credentials'))
    return '이메일 또는 비밀번호가 올바르지 않습니다.'
  if (message.includes('Email not confirmed'))
    return '이메일 인증이 완료되지 않았습니다.'
  if (message.includes('Too many requests'))
    return '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.'
  if (message.includes('User not found'))
    return '등록되지 않은 이메일입니다.'
  return '로그인 중 오류가 발생했습니다. 다시 시도해 주세요.'
}

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError(translateError(error.message))
      setLoading(false)
      return
    }

    const returnTo = searchParams.get('returnTo') ?? '/admin'
    router.push(returnTo)
    router.refresh()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-neutral-200 rounded-xl p-7 space-y-5 shadow-sm"
    >
      {/* 이메일 */}
      <div>
        <label
          htmlFor="email"
          className="block text-[11px] font-medium text-neutral-400 uppercase tracking-widest mb-1.5"
        >
          이메일
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
          autoFocus
          placeholder="admin@example.com"
          className="w-full border border-neutral-200 rounded-lg px-3.5 py-2.5 text-sm text-neutral-800 placeholder-neutral-300 focus:outline-none focus:border-neutral-500 transition-colors"
        />
      </div>

      {/* 비밀번호 */}
      <div>
        <label
          htmlFor="password"
          className="block text-[11px] font-medium text-neutral-400 uppercase tracking-widest mb-1.5"
        >
          비밀번호
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
          placeholder="••••••••"
          className="w-full border border-neutral-200 rounded-lg px-3.5 py-2.5 text-sm text-neutral-800 placeholder-neutral-300 focus:outline-none focus:border-neutral-500 transition-colors"
        />
      </div>

      {/* 에러 메시지 */}
      {error && (
        <div className="flex items-start gap-2 bg-red-50 border border-red-100 rounded-lg px-3.5 py-2.5">
          <span className="text-red-400 mt-0.5 shrink-0 text-sm">⚠</span>
          <p className="text-xs text-red-600 leading-relaxed">{error}</p>
        </div>
      )}

      {/* 로그인 버튼 */}
      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 bg-neutral-800 text-white text-sm rounded-lg hover:bg-neutral-700 active:bg-neutral-900 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            로그인 중…
          </span>
        ) : (
          '로그인'
        )}
      </button>
    </form>
  )
}

'use client'

import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import type { Award, Exhibition } from '@/lib/types'

type Lang = 'ko' | 'en'

function t(ko: string | null | undefined, en: string | null | undefined, lang: Lang) {
  if (lang === 'en') return en?.trim() || ko?.trim() || ''
  return ko?.trim() || ''
}

function formatYear(dateStr: string | null) {
  if (!dateStr) return ''
  return dateStr.slice(0, 4)
}

function formatDateRange(start: string | null, end: string | null, lang: Lang) {
  if (!start) return ''
  const fmt = (d: string) => {
    const date = new Date(d)
    if (lang === 'en') return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' })
    return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}`
  }
  return end ? `${fmt(start)} – ${fmt(end)}` : fmt(start)
}

// ─── 섹션 구분선 ─────────────────────────────────────────────────────────────

function SectionDivider() {
  return <div className="border-t border-neutral-200 my-16" />
}

// ─── 섹션 헤더 ───────────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] tracking-[0.3em] uppercase text-neutral-400 mb-8">{children}</p>
  )
}

// ─── Props ───────────────────────────────────────────────────────────────────

interface Props {
  awards: Award[]
  exhibitions: Exhibition[]
  initialLang: Lang
}

// ─── 메인 ────────────────────────────────────────────────────────────────────

export function AboutClient({ awards, exhibitions, initialLang }: Props) {
  const searchParams = useSearchParams()
  const lang: Lang = searchParams.get('lang') === 'en' ? 'en' : initialLang

  const kakaoUrl = process.env.NEXT_PUBLIC_KAKAO_CHANNEL_URL ?? '#'

  return (
    <div
      className="min-h-screen bg-[#FAFAFA]"
      style={{ fontFamily: '"Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif' }}
    >
      <div className="max-w-2xl mx-auto px-6 py-16">

        {/* ── 섹션 1: Artist Statement ──────────────────────────────────── */}
        <section>
          <SectionLabel>
            {lang === 'en' ? 'Artist Statement' : '작가의 말'}
          </SectionLabel>

          {lang === 'ko' ? (
            <div className="space-y-5 text-neutral-700 leading-[1.9] text-[15px]">
              <p>
                그림을 시작하기에 늦은 나이는 없다고 생각합니다. 50대에 유화를 처음 만났을 때, 캔버스 위의 색은 내가 오랫동안 말하지 못했던 것들을 대신 말해주었습니다.
              </p>
              <p>
                가족, 사랑, 잠 못 이루는 밤, 그리고 삶에 대한 오래된 질문들. 나는 색면(色面)을 통해 감정의 층위를 쌓아가며, 언어로는 닿을 수 없는 곳을 그림으로 도달하려 합니다.
              </p>
              <p>
                결혼과 내면의 관계, 수면과 의식의 경계, 철학적 사유가 만나는 지점에서 나의 작업이 태어납니다. 색은 단순한 물감이 아니라, 내가 살아온 시간의 흔적입니다.
              </p>
            </div>
          ) : (
            <div className="space-y-5 text-neutral-700 leading-[1.9] text-[15px]" style={{ fontFamily: '"Georgia", "Times New Roman", serif' }}>
              <p>
                I believe it is never too late to begin painting. When I first encountered oil painting in my fifties, the colors on canvas spoke for things I had long kept silent.
              </p>
              <p>
                Family, love, sleepless nights, and questions I had carried about life for years. Through fields of color, I layer the strata of emotion, reaching for places where words cannot go.
              </p>
              <p>
                My work is born at the intersection of marriage and interior life, the boundary between sleep and consciousness, and philosophical contemplation. Color, for me, is not mere pigment — it is the trace of time I have lived.
              </p>
            </div>
          )}
        </section>

        <SectionDivider />

        {/* ── 섹션 2: Biography ─────────────────────────────────────────── */}
        <section>
          <SectionLabel>
            {lang === 'en' ? 'Biography' : '작가 소개'}
          </SectionLabel>

          <div className="space-y-6">
            {/* 이름 */}
            <div>
              <h2
                className="text-2xl font-extralight text-neutral-800 tracking-wide"
                style={{ fontFamily: lang === 'en' ? '"Georgia", "Times New Roman", serif' : 'inherit' }}
              >
                {lang === 'en' ? 'Jeon Kyung' : '전경'}
              </h2>
              <p className="text-sm text-neutral-400 mt-1 tracking-wide">
                {lang === 'en' ? 'Jeon Kyung · 全境' : '전경 · Jeon Kyung'}
              </p>
            </div>

            {/* 이력 항목 */}
            <dl className="space-y-4 text-sm">
              {[
                {
                  label: lang === 'en' ? 'Practice' : '작업',
                  value: lang === 'en'
                    ? 'Began oil painting in her fifties'
                    : '50대에 유화 입문',
                },
                {
                  label: lang === 'en' ? 'Specialty' : '전공',
                  value: lang === 'en'
                    ? 'Color Field Abstraction'
                    : '색면 추상 (Color Field Abstraction)',
                },
                {
                  label: lang === 'en' ? 'Themes' : '주제',
                  value: lang === 'en'
                    ? 'Family · Marriage · Inner Emotion · Sleep · Philosophical Inquiry'
                    : '가족 · 결혼 · 내면 감정 · 수면 장애 · 철학적 사유',
                },
              ].map(({ label, value }) => (
                <div key={label} className="flex gap-6">
                  <dt className="w-24 shrink-0 text-neutral-400">{label}</dt>
                  <dd className="text-neutral-700">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <SectionDivider />

        {/* ── 섹션 3: Awards & Exhibition History ──────────────────────── */}
        <section>
          <SectionLabel>
            {lang === 'en' ? 'Awards & Exhibitions' : '수상 및 전시 이력'}
          </SectionLabel>

          {/* 수상 이력 */}
          {awards.length > 0 && (
            <div className="mb-12">
              <h3 className="text-xs tracking-widest uppercase text-neutral-500 mb-6">
                {lang === 'en' ? 'Awards' : '수상'}
              </h3>
              <ul className="space-y-0">
                {awards.map((award, i) => (
                  <li key={i} className="flex gap-6 py-4 border-b border-neutral-100 last:border-0">
                    <span className="w-12 shrink-0 text-sm text-neutral-400 tabular-nums">
                      {award.year}
                    </span>
                    <div>
                      <p className="text-sm text-neutral-800">
                        {t(award.title, award.title_en, lang)}
                      </p>
                      <p className="text-xs text-neutral-400 mt-0.5">{award.organization}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 전시 이력 */}
          {exhibitions.length > 0 && (
            <div>
              <h3 className="text-xs tracking-widest uppercase text-neutral-500 mb-6">
                {lang === 'en' ? 'Exhibition History' : '전시 이력'}
              </h3>
              <ul className="space-y-0">
                {exhibitions.map((ex) => (
                  <li key={ex.id} className="flex gap-6 py-4 border-b border-neutral-100 last:border-0">
                    <span className="w-12 shrink-0 text-sm text-neutral-400 tabular-nums">
                      {formatYear(ex.start_date)}
                    </span>
                    <div className="flex-1">
                      <Link
                        href={`/exhibition/${ex.slug}${lang === 'en' ? '?lang=en' : ''}`}
                        className="text-sm text-neutral-800 hover:text-neutral-500 transition-colors"
                      >
                        {t(ex.title, ex.title_en, lang)}
                      </Link>
                      {ex.venue && (
                        <p className="text-xs text-neutral-400 mt-0.5">
                          {t(ex.venue, ex.venue_en, lang)}
                          {(ex.start_date || ex.end_date) && (
                            <span className="ml-2">
                              · {formatDateRange(ex.start_date, ex.end_date, lang)}
                            </span>
                          )}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {awards.length === 0 && exhibitions.length === 0 && (
            <p className="text-sm text-neutral-400">
              {lang === 'en' ? 'To be updated.' : '업데이트 예정입니다.'}
            </p>
          )}
        </section>

        <SectionDivider />

        {/* ── 섹션 4: Contact ───────────────────────────────────────────── */}
        <section>
          <SectionLabel>Contact</SectionLabel>

          <div className="space-y-4">
            <p className="text-sm text-neutral-600 leading-relaxed">
              {lang === 'en'
                ? 'For inquiries about artworks, exhibitions, or collaborations, please reach out via KakaoTalk.'
                : '작품 구매, 전시 협업, 기타 문의는 카카오톡 채널을 통해 연락 주세요.'}
            </p>

            <a
              href={kakaoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#FEE500] hover:bg-[#f0d800] text-[#3C1E1E] text-sm font-medium rounded-full transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 3C6.477 3 2 6.477 2 10.8c0 2.726 1.608 5.13 4.04 6.59L5.1 21l4.547-2.98A11.6 11.6 0 0 0 12 18.6c5.523 0 10-3.477 10-7.8S17.523 3 12 3Z" />
              </svg>
              {lang === 'en' ? 'Contact via KakaoTalk' : '카카오톡 문의'}
            </a>
          </div>
        </section>

      </div>

      {/* 푸터 */}
      <footer className="border-t border-neutral-100 py-8 text-center">
        <p className="text-xs text-neutral-300">© {new Date().getFullYear()} Jeon Kyung</p>
      </footer>
    </div>
  )
}

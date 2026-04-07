'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createExhibition, updateExhibition, deleteExhibition } from '@/lib/actions/exhibitions'
import { cn } from '@/lib/utils'
import type { Exhibition, ExhibitionStatus } from '@/lib/types'

const STATUS_OPTIONS: { value: ExhibitionStatus; label: string }[] = [
  { value: 'draft',    label: '초안' },
  { value: 'upcoming', label: '예정' },
  { value: 'ongoing',  label: '진행중' },
  { value: 'ended',    label: '종료' },
]

// ─── 슬러그 자동 생성 ─────────────────────────────────────────────────────────

function autoSlug(title: string, date?: string) {
  const year = date ? date.slice(0, 4) : new Date().getFullYear()
  const base = title
    .toLowerCase()
    .replace(/[가-힣]/g, '')       // 한글 제거 (영문 제목에서만 동작)
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
  return base ? `${base}-${year}` : `exhibition-${year}`
}

// ─── 토글 ─────────────────────────────────────────────────────────────────────

function Toggle({ name, checked, onChange, label }: {
  name: string; checked: boolean; onChange: (v: boolean) => void; label: string
}) {
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none',
          checked ? 'bg-neutral-800' : 'bg-neutral-200'
        )}
      >
        <span className={cn(
          'inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform',
          checked ? 'translate-x-[18px]' : 'translate-x-[3px]'
        )} />
        <input type="hidden" name={name} value={checked ? 'true' : 'false'} />
      </button>
      <span className="text-sm text-neutral-600">{label}</span>
    </div>
  )
}

const inputCls = 'w-full border border-neutral-200 rounded-lg px-3.5 py-2.5 text-sm text-neutral-800 placeholder-neutral-300 focus:outline-none focus:border-neutral-500 transition-colors'

// ─── 메인 폼 ─────────────────────────────────────────────────────────────────

interface Props {
  exhibition?: Exhibition
}

export function ExhibitionForm({ exhibition }: Props) {
  const isEdit = !!exhibition
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [isPublic, setIsPublic] = useState(exhibition?.is_public ?? false)
  const [slug, setSlug] = useState(exhibition?.slug ?? '')
  const [titleEn, setTitleEn] = useState(exhibition?.title_en ?? '')
  const [startDate, setStartDate] = useState(exhibition?.start_date ?? '')

  // title_en + start_date로 슬러그 자동 제안
  function handleTitleEnChange(val: string) {
    setTitleEn(val)
    if (!isEdit || !exhibition?.slug) {
      setSlug(autoSlug(val, startDate))
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const fd = new FormData(e.currentTarget)

    startTransition(async () => {
      try {
        if (isEdit) {
          await updateExhibition(exhibition.id, fd)
        } else {
          await createExhibition(fd)
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : '저장 중 오류가 발생했습니다.')
      }
    })
  }

  async function handleDelete() {
    if (!exhibition) return
    if (!confirm(`"${exhibition.title}" 전시를 삭제하시겠습니까?\n모든 작품 배정 정보도 함께 삭제됩니다.`)) return
    setIsDeleting(true)
    try {
      await deleteExhibition(exhibition.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : '삭제 중 오류가 발생했습니다.')
      setIsDeleting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">

      {error && (
        <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-sm text-red-600">{error}</div>
      )}

      {/* 전시명 */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] font-medium text-neutral-400 uppercase tracking-widest mb-1.5">
            전시명 (국문) <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            name="title"
            required
            defaultValue={exhibition?.title}
            placeholder="봄 개인전"
            className={inputCls}
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-neutral-400 uppercase tracking-widest mb-1.5">
            전시명 (영문)
          </label>
          <input
            type="text"
            name="title_en"
            value={titleEn}
            onChange={(e) => handleTitleEnChange(e.target.value)}
            placeholder="Spring Solo Exhibition"
            className={inputCls}
          />
        </div>
      </div>

      {/* 슬러그 */}
      <div>
        <label className="block text-[11px] font-medium text-neutral-400 uppercase tracking-widest mb-1.5">
          슬러그 (URL) <span className="text-red-400">*</span>
        </label>
        <div className="flex items-center gap-2">
          <span className="text-sm text-neutral-400 shrink-0">/exhibition/</span>
          <input
            type="text"
            name="slug"
            required
            value={slug}
            onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
            placeholder="spring-exhibition-2025"
            pattern="[a-z0-9][a-z0-9\-]*[a-z0-9]"
            title="소문자 영숫자와 하이픈만 사용 가능합니다"
            className={cn(inputCls, 'flex-1')}
          />
        </div>
        <p className="text-xs text-neutral-400 mt-1">소문자 영숫자와 하이픈(-)만 사용 가능합니다.</p>
      </div>

      {/* 장소 */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] font-medium text-neutral-400 uppercase tracking-widest mb-1.5">장소 (국문)</label>
          <input type="text" name="venue" defaultValue={exhibition?.venue ?? ''} placeholder="갤러리 봄" className={inputCls} />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-neutral-400 uppercase tracking-widest mb-1.5">장소 (영문)</label>
          <input type="text" name="venue_en" defaultValue={exhibition?.venue_en ?? ''} placeholder="Gallery Bom" className={inputCls} />
        </div>
      </div>

      {/* 주소 */}
      <div>
        <label className="block text-[11px] font-medium text-neutral-400 uppercase tracking-widest mb-1.5">주소</label>
        <input type="text" name="address" defaultValue={exhibition?.address ?? ''} placeholder="서울시 종로구 …" className={inputCls} />
      </div>

      {/* 기간 */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] font-medium text-neutral-400 uppercase tracking-widest mb-1.5">시작일</label>
          <input
            type="date"
            name="start_date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-neutral-400 uppercase tracking-widest mb-1.5">종료일</label>
          <input type="date" name="end_date" defaultValue={exhibition?.end_date ?? ''} className={inputCls} />
        </div>
      </div>

      {/* 상태 */}
      <div>
        <label className="block text-[11px] font-medium text-neutral-400 uppercase tracking-widest mb-1.5">상태</label>
        <select name="status" defaultValue={exhibition?.status ?? 'draft'} className={inputCls}>
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {/* 설명 */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] font-medium text-neutral-400 uppercase tracking-widest mb-1.5">전시 설명 (국문)</label>
          <textarea name="description" rows={5} defaultValue={exhibition?.description ?? ''} placeholder="전시에 대한 설명을 입력하세요." className={cn(inputCls, 'resize-none')} />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-neutral-400 uppercase tracking-widest mb-1.5">전시 설명 (영문)</label>
          <textarea name="description_en" rows={5} defaultValue={exhibition?.description_en ?? ''} placeholder="Exhibition description in English." className={cn(inputCls, 'resize-none')} />
        </div>
      </div>

      {/* 공개 여부 */}
      <div className="py-4 border-y border-neutral-100">
        <Toggle name="is_public" checked={isPublic} onChange={setIsPublic} label="전시 공개 (QR 접근 허용)" />
      </div>

      {/* 버튼 */}
      <div className="flex items-center justify-between">
        {isEdit ? (
          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="text-sm text-red-400 hover:text-red-600 transition-colors disabled:opacity-40"
          >
            {isDeleting ? '삭제 중…' : '전시 삭제'}
          </button>
        ) : <div />}

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push('/admin/exhibitions')}
            className="px-4 py-2 text-sm text-neutral-500 hover:text-neutral-700 transition-colors"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="px-5 py-2 bg-neutral-800 text-white text-sm rounded-lg hover:bg-neutral-700 transition-colors disabled:opacity-40"
          >
            {isPending ? '저장 중…' : isEdit ? '수정 저장' : '전시 등록'}
          </button>
        </div>
      </div>
    </form>
  )
}

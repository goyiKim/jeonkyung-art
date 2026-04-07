'use client'

import { useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { ImageUpload } from './ImageUpload'
import { createArtwork, updateArtwork, deleteArtwork } from '@/lib/actions/artworks'
import { cn } from '@/lib/utils'
import type { Artwork, Series, Award } from '@/lib/types'

// ─── 토글 컴포넌트 ───────────────────────────────────────────────────────────

function Toggle({
  name, checked, onChange,
}: {
  name: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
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
      <span
        className={cn(
          'inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform',
          checked ? 'translate-x-[18px]' : 'translate-x-[3px]'
        )}
      />
      {/* hidden input for form submission */}
      <input type="hidden" name={name} value={checked ? 'true' : 'false'} />
    </button>
  )
}

// ─── 필드 레이블 ─────────────────────────────────────────────────────────────

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-[11px] font-medium text-neutral-400 uppercase tracking-widest mb-1.5">
      {children}{required && <span className="text-red-400 ml-0.5">*</span>}
    </label>
  )
}

// ─── 인풋 스타일 ─────────────────────────────────────────────────────────────

const inputCls = 'w-full border border-neutral-200 rounded-lg px-3.5 py-2.5 text-sm text-neutral-800 placeholder-neutral-300 focus:outline-none focus:border-neutral-500 transition-colors'
const textareaCls = `${inputCls} resize-none`

// ─── 수상 이력 항목 ──────────────────────────────────────────────────────────

interface AwardRowProps {
  index: number
  award: Partial<Award>
  onChange: (i: number, field: keyof Award, value: string | number) => void
  onRemove: (i: number) => void
}

function AwardRow({ index: i, award, onChange, onRemove }: AwardRowProps) {
  return (
    <div className="border border-neutral-100 rounded-xl p-4 space-y-3 bg-neutral-50/50">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-neutral-400 uppercase tracking-widest">수상 {i + 1}</span>
        <button
          type="button"
          onClick={() => onRemove(i)}
          className="text-xs text-neutral-300 hover:text-red-500 transition-colors"
        >
          삭제
        </button>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <FieldLabel>수상명 (국문)</FieldLabel>
          <input
            type="text"
            name={`award_title_${i}`}
            value={award.title ?? ''}
            onChange={(e) => onChange(i, 'title', e.target.value)}
            placeholder="대한민국 미술대전 특선"
            className={inputCls}
          />
        </div>
        <div>
          <FieldLabel>수상명 (영문)</FieldLabel>
          <input
            type="text"
            name={`award_title_en_${i}`}
            value={award.title_en ?? ''}
            onChange={(e) => onChange(i, 'title_en', e.target.value)}
            placeholder="Korea Art Exhibition"
            className={inputCls}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <FieldLabel>수상 연도</FieldLabel>
          <input
            type="number"
            name={`award_year_${i}`}
            value={award.year ?? ''}
            onChange={(e) => onChange(i, 'year', Number(e.target.value))}
            placeholder={String(new Date().getFullYear())}
            min={1900}
            max={new Date().getFullYear() + 1}
            className={inputCls}
          />
        </div>
        <div>
          <FieldLabel>주관 기관</FieldLabel>
          <input
            type="text"
            name={`award_organization_${i}`}
            value={award.organization ?? ''}
            onChange={(e) => onChange(i, 'organization', e.target.value)}
            placeholder="한국미술협회"
            className={inputCls}
          />
        </div>
      </div>
    </div>
  )
}

// ─── 메인 폼 ─────────────────────────────────────────────────────────────────

interface Props {
  artwork?: Artwork        // undefined이면 신규 등록
  seriesList: Series[]
}

export function ArtworkForm({ artwork, seriesList }: Props) {
  const isEdit = !!artwork
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const [isPending, startTransition] = useTransition()
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 이미지
  const artworkId = artwork?.id ?? crypto.randomUUID()
  const [imageUrl, setImageUrl] = useState(artwork?.image_url ?? '')

  // 토글 상태
  const [isSold, setIsSold] = useState(artwork?.is_sold ?? false)
  const [isPublished, setIsPublished] = useState(artwork?.is_published ?? false)
  const [priceVisible, setPriceVisible] = useState(artwork?.price_visible ?? true)

  // 크기 미리보기
  const [width, setWidth] = useState(artwork?.width ? String(artwork.width) : '')
  const [height, setHeight] = useState(artwork?.height ? String(artwork.height) : '')
  const sizeDisplay = width && height ? `${width} × ${height} cm` : null

  // 수상 이력
  const [awards, setAwards] = useState<Partial<Award>[]>(artwork?.awards ?? [])

  function addAward() {
    setAwards((prev) => [...prev, { title: '', year: new Date().getFullYear(), organization: '' }])
  }

  function updateAwardField(i: number, field: keyof Award, value: string | number) {
    setAwards((prev) => prev.map((a, idx) => idx === i ? { ...a, [field]: value } : a))
  }

  function removeAward(i: number) {
    setAwards((prev) => prev.filter((_, idx) => idx !== i))
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    const fd = new FormData(e.currentTarget)
    fd.set('image_url', imageUrl)
    fd.set('is_sold', isSold ? 'true' : 'false')
    fd.set('is_published', isPublished ? 'true' : 'false')
    fd.set('price_visible', priceVisible ? 'true' : 'false')

    startTransition(async () => {
      try {
        if (isEdit) {
          await updateArtwork(artwork.id, fd)
        } else {
          await createArtwork(fd)
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : '저장 중 오류가 발생했습니다.')
      }
    })
  }

  async function handleDelete() {
    if (!artwork) return
    if (!confirm(`"${artwork.title}" 작품을 삭제하시겠습니까?\n이 작업은 되돌릴 수 없습니다.`)) return
    setIsDeleting(true)
    try {
      await deleteArtwork(artwork.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : '삭제 중 오류가 발생했습니다.')
      setIsDeleting(false)
    }
  }

  const saving = isPending

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-8 pb-16">

      {/* 전역 에러 */}
      {error && (
        <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="grid grid-cols-[320px,1fr] gap-8 items-start">

        {/* 왼쪽: 이미지 업로드 */}
        <div>
          <FieldLabel>작품 이미지</FieldLabel>
          <ImageUpload
            artworkId={artworkId}
            currentUrl={artwork?.image_url}
            onUpload={setImageUrl}
          />
        </div>

        {/* 오른쪽: 기본 정보 */}
        <div className="space-y-5">

          {/* 제목 */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <FieldLabel required>제목 (국문)</FieldLabel>
              <input
                type="text"
                name="title"
                required
                defaultValue={artwork?.title}
                placeholder="작품 제목"
                className={inputCls}
              />
            </div>
            <div>
              <FieldLabel>제목 (영문)</FieldLabel>
              <input
                type="text"
                name="title_en"
                defaultValue={artwork?.title_en ?? ''}
                placeholder="Title in English"
                className={inputCls}
              />
            </div>
          </div>

          {/* 시리즈 + 연도 */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <FieldLabel>시리즈</FieldLabel>
              <select
                name="series_id"
                defaultValue={artwork?.series_id ?? ''}
                className={inputCls}
              >
                <option value="">— 없음 —</option>
                {seriesList.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <FieldLabel>제작연도</FieldLabel>
              <input
                type="number"
                name="year"
                defaultValue={artwork?.year ?? ''}
                placeholder={String(new Date().getFullYear())}
                min={1900}
                max={new Date().getFullYear() + 1}
                className={inputCls}
              />
            </div>
          </div>

          {/* 크기 */}
          <div>
            <FieldLabel>크기 (cm)</FieldLabel>
            <div className="flex items-center gap-2">
              <input
                type="number"
                name="width"
                value={width}
                onChange={(e) => setWidth(e.target.value)}
                placeholder="가로"
                min={0}
                step={0.1}
                className={cn(inputCls, 'w-28')}
              />
              <span className="text-neutral-400 shrink-0">×</span>
              <input
                type="number"
                name="height"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                placeholder="세로"
                min={0}
                step={0.1}
                className={cn(inputCls, 'w-28')}
              />
              {sizeDisplay && (
                <span className="text-sm text-neutral-500 ml-1">{sizeDisplay}</span>
              )}
            </div>
          </div>

          {/* 재료 */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <FieldLabel>재료 (국문)</FieldLabel>
              <input
                type="text"
                name="medium"
                defaultValue={artwork?.medium ?? 'Oil on canvas'}
                className={inputCls}
              />
            </div>
            <div>
              <FieldLabel>재료 (영문)</FieldLabel>
              <input
                type="text"
                name="medium_en"
                defaultValue={artwork?.medium_en ?? ''}
                placeholder="Oil on canvas"
                className={inputCls}
              />
            </div>
          </div>

          {/* 가격 */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <FieldLabel>가격</FieldLabel>
              <div className="flex items-center gap-2">
                <span className="text-xs text-neutral-400">가격 공개</span>
                <Toggle
                  name="price_visible"
                  checked={priceVisible}
                  onChange={setPriceVisible}
                />
              </div>
            </div>
            <div className="relative">
              <input
                type="number"
                name="price"
                defaultValue={artwork?.price ?? ''}
                placeholder="비워두면 비공개"
                min={0}
                step={10000}
                className={cn(inputCls, 'pr-8')}
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-neutral-400">원</span>
            </div>
          </div>

        </div>
      </div>

      {/* ── 설명 ───────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-6">
        <div>
          <FieldLabel>작품 설명 (국문)</FieldLabel>
          <textarea
            name="description"
            rows={6}
            defaultValue={artwork?.description ?? ''}
            placeholder="작품에 대한 설명을 입력하세요."
            className={textareaCls}
          />
        </div>
        <div>
          <FieldLabel>작품 설명 (영문)</FieldLabel>
          <textarea
            name="description_en"
            rows={6}
            defaultValue={artwork?.description_en ?? ''}
            placeholder="English description (optional)"
            className={textareaCls}
          />
          <p className="text-xs text-neutral-400 mt-1">비워두면 영문 페이지에서 국문 설명이 표시됩니다.</p>
        </div>
      </div>

      {/* ── 상태 토글 ────────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-8 py-4 border-y border-neutral-100">
        <div className="flex items-center gap-3">
          <Toggle name="is_published" checked={isPublished} onChange={setIsPublished} />
          <span className="text-sm text-neutral-600">갤러리 공개</span>
        </div>
        <div className="flex items-center gap-3">
          <Toggle name="is_sold" checked={isSold} onChange={setIsSold} />
          <span className="text-sm text-neutral-600">판매완료</span>
        </div>
      </div>

      {/* ── 수상 이력 ────────────────────────────────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-medium text-neutral-700">수상 이력</h2>
          <button
            type="button"
            onClick={addAward}
            className="text-xs text-neutral-500 hover:text-neutral-800 border border-neutral-200 rounded-lg px-3 py-1.5 transition-colors"
          >
            + 추가
          </button>
        </div>

        {awards.length === 0 ? (
          <p className="text-sm text-neutral-400 py-4 text-center border border-dashed border-neutral-200 rounded-xl">
            등록된 수상 이력이 없습니다.
          </p>
        ) : (
          <div className="space-y-3">
            {awards.map((award, i) => (
              <AwardRow
                key={i}
                index={i}
                award={award}
                onChange={updateAwardField}
                onRemove={removeAward}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── 하단 버튼 ─────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between pt-2">
        {isEdit ? (
          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="text-sm text-red-400 hover:text-red-600 transition-colors disabled:opacity-40"
          >
            {isDeleting ? '삭제 중…' : '작품 삭제'}
          </button>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push('/admin/artworks')}
            className="px-4 py-2 text-sm text-neutral-500 hover:text-neutral-700 transition-colors"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 bg-neutral-800 text-white text-sm rounded-lg hover:bg-neutral-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {saving ? '저장 중…' : isEdit ? '수정 저장' : '작품 등록'}
          </button>
        </div>
      </div>

    </form>
  )
}

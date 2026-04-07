'use client'

import { useRef, useState, useTransition, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ImageUpload } from './ImageUpload'
import { createArtwork, updateArtwork, deleteArtwork } from '@/lib/actions/artworks'
import { createSeriesAndReturn } from '@/lib/actions/series'
import { createExhibitionAndReturn } from '@/lib/actions/exhibitions'
import { cn } from '@/lib/utils'
import type { Artwork, Series, Award } from '@/lib/types'

// ─── 캔버스 호수 규격표 ──────────────────────────────────────────────────────

type CanvasType = 'F' | 'P' | 'M' | 'S'

const CANVAS_SIZES: Record<CanvasType, Record<number, [number, number]>> = {
  F: { 0:[18,14],1:[22,16],2:[24,19],3:[27,22],4:[33,24],5:[35,27],6:[41,32],8:[46,38],10:[53,46],12:[61,50],15:[65,54],20:[73,61],25:[80,65],30:[91,73],40:[100,80],50:[117,91],60:[130,97],80:[146,114],100:[162,130],120:[194,130],150:[227,182],200:[259,194] },
  P: { 0:[18,12],1:[22,14],2:[24,16],3:[27,19],4:[33,22],5:[35,24],6:[41,27],8:[46,33],10:[53,41],12:[61,46],15:[65,50],20:[73,54],25:[80,60],30:[91,65],40:[100,73],50:[117,80],60:[130,89],80:[146,97],100:[162,112],120:[194,112],150:[227,152],200:[259,162] },
  M: { 0:[18,10],1:[22,12],2:[24,14],3:[27,16],4:[33,19],5:[35,22],6:[41,24],8:[46,27],10:[53,33],12:[61,41],15:[65,46],20:[73,50],25:[80,54],30:[91,60],40:[100,65],50:[117,73],60:[130,80],80:[146,89],100:[162,97],120:[194,97],150:[227,121],200:[259,130] },
  S: { 0:[18,18],1:[22,22],2:[24,24],3:[27,27],4:[33,33],5:[35,35],6:[41,41],8:[46,46],10:[53,53],12:[61,61],15:[65,65],20:[73,73],25:[80,80],30:[91,91],40:[100,100],50:[117,117],60:[130,130],80:[146,146],100:[162,162],120:[194,194],150:[227,227],200:[259,259] },
}

const CANVAS_NUMS = [0,1,2,3,4,5,6,8,10,12,15,20,25,30,40,50,60,80,100,120,150,200]

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
}

// ─── Exhibition 타입 (인라인 추가용) ──────────────────────────────────────────

interface ExhibitionItem {
  id: string
  title: string
  title_en: string | null
  slug: string
  start_date: string | null
  end_date: string | null
}

// ─── 공통 UI ─────────────────────────────────────────────────────────────────

function Toggle({ name, checked, onChange }: { name: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn('relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none', checked ? 'bg-neutral-800' : 'bg-neutral-200')}
    >
      <span className={cn('inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform', checked ? 'translate-x-[18px]' : 'translate-x-[3px]')} />
      <input type="hidden" name={name} value={checked ? 'true' : 'false'} />
    </button>
  )
}

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-[11px] font-medium text-neutral-400 uppercase tracking-widest mb-1.5">
      {children}{required && <span className="text-red-400 ml-0.5">*</span>}
    </label>
  )
}

const inputCls = 'w-full border border-neutral-200 rounded-lg px-3.5 py-2.5 text-sm text-neutral-800 placeholder-neutral-300 focus:outline-none focus:border-neutral-500 transition-colors'
const textareaCls = `${inputCls} resize-none`
const smallInputCls = 'border border-neutral-200 rounded-lg px-3 py-2 text-sm text-neutral-800 placeholder-neutral-300 focus:outline-none focus:border-neutral-500 transition-colors'

// ─── 수상 이력 행 ─────────────────────────────────────────────────────────────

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
        <button type="button" onClick={() => onRemove(i)} className="text-xs text-neutral-300 hover:text-red-500 transition-colors">삭제</button>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <FieldLabel>수상명 (국문)</FieldLabel>
          <input type="text" name={`award_title_${i}`} value={award.title ?? ''} onChange={(e) => onChange(i, 'title', e.target.value)} placeholder="대한민국 미술대전 특선" className={inputCls} />
        </div>
        <div>
          <FieldLabel>수상명 (영문)</FieldLabel>
          <input type="text" name={`award_title_en_${i}`} value={award.title_en ?? ''} onChange={(e) => onChange(i, 'title_en', e.target.value)} placeholder="Korea Art Exhibition" className={inputCls} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <FieldLabel>수상 연도</FieldLabel>
          <input type="number" name={`award_year_${i}`} value={award.year ?? ''} onChange={(e) => onChange(i, 'year', Number(e.target.value))} placeholder={String(new Date().getFullYear())} min={1900} max={new Date().getFullYear() + 1} className={inputCls} />
        </div>
        <div>
          <FieldLabel>주관 기관</FieldLabel>
          <input type="text" name={`award_organization_${i}`} value={award.organization ?? ''} onChange={(e) => onChange(i, 'organization', e.target.value)} placeholder="한국미술협회" className={inputCls} />
        </div>
      </div>
    </div>
  )
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface Props {
  artwork?: Artwork
  seriesList: Series[]
  exhibitionsList: ExhibitionItem[]
  artworkExhibitionIds: string[]
}

// ─── 메인 폼 ─────────────────────────────────────────────────────────────────

export function ArtworkForm({ artwork, seriesList: initialSeriesList, exhibitionsList: initialExhibitionsList, artworkExhibitionIds }: Props) {
  const isEdit = !!artwork
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 이미지
  const artworkId = artwork?.id ?? crypto.randomUUID()
  const [imageUrl, setImageUrl] = useState(artwork?.image_url ?? '')

  // 토글
  const [isSold, setIsSold] = useState(artwork?.is_sold ?? false)
  const [isPublished, setIsPublished] = useState(artwork?.is_published ?? true)
  const [priceVisible, setPriceVisible] = useState(artwork?.price_visible ?? true)

  // ── 캔버스 규격 ──────────────────────────────────────────────────────────────
  const [canvasNum, setCanvasNum] = useState('')
  const [canvasType, setCanvasType] = useState<CanvasType | ''>('')
  const [width, setWidth] = useState(artwork?.width ? String(artwork.width) : '')
  const [height, setHeight] = useState(artwork?.height ? String(artwork.height) : '')
  const [sizeUserEdited, setSizeUserEdited] = useState(false)

  // 호수/형식 변경 시 자동 입력
  useEffect(() => {
    if (!canvasNum || !canvasType || sizeUserEdited) return
    const num = parseInt(canvasNum)
    const size = CANVAS_SIZES[canvasType][num]
    if (size) {
      setWidth(String(size[0]))
      setHeight(String(size[1]))
    }
  }, [canvasNum, canvasType, sizeUserEdited])

  function handleWidthChange(v: string) {
    setWidth(v)
    // 자동입력된 값과 다르면 수동 편집 표시
    if (canvasNum && canvasType) {
      const size = CANVAS_SIZES[canvasType][parseInt(canvasNum)]
      if (size && v !== String(size[0])) {
        setSizeUserEdited(true)
        setCanvasNum('')
        setCanvasType('')
      }
    }
  }

  function handleHeightChange(v: string) {
    setHeight(v)
    if (canvasNum && canvasType) {
      const size = CANVAS_SIZES[canvasType][parseInt(canvasNum)]
      if (size && v !== String(size[1])) {
        setSizeUserEdited(true)
        setCanvasNum('')
        setCanvasType('')
      }
    }
  }

  const sizeLabel = width && height
    ? canvasNum && canvasType && !sizeUserEdited
      ? `${width} × ${height} cm (${canvasNum}호 ${canvasType}`
      : `${width} × ${height} cm`
    : null

  // ── 가격 자동 계산 ────────────────────────────────────────────────────────────
  const [pricePerHo, setPricePerHo] = useState('')
  const [price, setPrice] = useState(artwork?.price ? String(artwork.price) : '')
  const [priceUserEdited, setPriceUserEdited] = useState(false)

  useEffect(() => {
    if (!pricePerHo || !canvasNum || priceUserEdited) return
    const total = parseInt(canvasNum) * parseInt(pricePerHo)
    if (!isNaN(total)) setPrice(String(total))
  }, [pricePerHo, canvasNum, priceUserEdited])

  function handlePriceChange(v: string) {
    setPrice(v)
    if (pricePerHo && canvasNum) {
      const auto = parseInt(canvasNum) * parseInt(pricePerHo)
      if (!isNaN(auto) && v !== String(auto)) {
        setPriceUserEdited(true)
        setPricePerHo('')
      }
    }
  }

  // ── 시리즈 ──────────────────────────────────────────────────────────────────
  const [seriesList, setSeriesList] = useState(initialSeriesList)
  const [seriesId, setSeriesId] = useState(artwork?.series_id ?? '')
  const [showNewSeries, setShowNewSeries] = useState(false)
  const [newSeriesName, setNewSeriesName] = useState('')
  const [newSeriesNameEn, setNewSeriesNameEn] = useState('')
  const [creatingSeries, setCreatingSeries] = useState(false)

  async function handleCreateSeries() {
    if (!newSeriesName.trim()) return
    setCreatingSeries(true)
    try {
      const created = await createSeriesAndReturn(newSeriesName, newSeriesNameEn)
      setSeriesList((prev) => [...prev, { ...created, description: null, description_en: null, created_at: '', updated_at: '' }])
      setSeriesId(created.id)
      setShowNewSeries(false)
      setNewSeriesName('')
      setNewSeriesNameEn('')
    } catch (e) {
      setError(e instanceof Error ? e.message : '시리즈 생성 실패')
    } finally {
      setCreatingSeries(false)
    }
  }

  // ── 전시 배정 ────────────────────────────────────────────────────────────────
  const [exhibitionsList, setExhibitionsList] = useState(initialExhibitionsList)
  const [selectedExhibitionIds, setSelectedExhibitionIds] = useState<string[]>(artworkExhibitionIds)
  const [showNewExhibition, setShowNewExhibition] = useState(false)
  const [newEx, setNewEx] = useState({ title: '', title_en: '', venue: '', start_date: '', end_date: '', slug: '' })
  const [creatingExhibition, setCreatingExhibition] = useState(false)

  function toggleExhibition(id: string) {
    setSelectedExhibitionIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  async function handleCreateExhibition() {
    if (!newEx.title.trim()) return
    setCreatingExhibition(true)
    try {
      const created = await createExhibitionAndReturn({
        title: newEx.title,
        title_en: newEx.title_en,
        venue: newEx.venue,
        start_date: newEx.start_date,
        end_date: newEx.end_date,
        slug: newEx.slug || slugify(newEx.title),
      })
      setExhibitionsList((prev) => [...prev, { ...created, start_date: null, end_date: null }])
      setSelectedExhibitionIds((prev) => [...prev, created.id])
      setShowNewExhibition(false)
      setNewEx({ title: '', title_en: '', venue: '', start_date: '', end_date: '', slug: '' })
    } catch (e) {
      setError(e instanceof Error ? e.message : '전시 생성 실패')
    } finally {
      setCreatingExhibition(false)
    }
  }

  // ── 수상 이력 ────────────────────────────────────────────────────────────────
  const [awards, setAwards] = useState<Partial<Award>[]>(artwork?.awards ?? [])

  function addAward() { setAwards((prev) => [...prev, { title: '', year: new Date().getFullYear(), organization: '' }]) }
  function updateAwardField(i: number, field: keyof Award, value: string | number) {
    setAwards((prev) => prev.map((a, idx) => idx === i ? { ...a, [field]: value } : a))
  }
  function removeAward(i: number) { setAwards((prev) => prev.filter((_, idx) => idx !== i)) }

  // ── 제출 ────────────────────────────────────────────────────────────────────

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    const fd = new FormData(e.currentTarget)
    // 상태로 관리하는 값들 명시적으로 설정
    fd.set('image_url', imageUrl)
    fd.set('is_sold', isSold ? 'true' : 'false')
    fd.set('is_published', isPublished ? 'true' : 'false')
    fd.set('price_visible', priceVisible ? 'true' : 'false')
    fd.set('width', width)
    fd.set('height', height)
    fd.set('price', price)
    fd.set('series_id', seriesId)
    // 전시 배정
    fd.delete('exhibition_id')
    selectedExhibitionIds.forEach((id) => fd.append('exhibition_id', id))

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

  // ─────────────────────────────────────────────────────────────────────────────

  return (
    <form onSubmit={handleSubmit} className="space-y-10 pb-16">

      {/* 전역 에러 */}
      {error && (
        <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-sm text-red-600">{error}</div>
      )}

      {/* ── 이미지 + 기본 정보 ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-[300px,1fr] gap-8 items-start">

        {/* 이미지 */}
        <div>
          <FieldLabel>작품 이미지</FieldLabel>
          <ImageUpload artworkId={artworkId} currentUrl={artwork?.image_url} onUpload={setImageUrl} />
        </div>

        {/* 기본 정보 */}
        <div className="space-y-5">

          {/* 제목 */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <FieldLabel required>제목 (국문)</FieldLabel>
              <input type="text" name="title" required defaultValue={artwork?.title} placeholder="작품 제목" className={inputCls} />
            </div>
            <div>
              <FieldLabel>제목 (영문)</FieldLabel>
              <input type="text" name="title_en" defaultValue={artwork?.title_en ?? ''} placeholder="Title in English" className={inputCls} />
            </div>
          </div>

          {/* 시리즈 (인라인 추가 포함) */}
          <div>
            <FieldLabel>시리즈</FieldLabel>
            <select
              value={seriesId}
              onChange={(e) => {
                if (e.target.value === '__new__') {
                  setShowNewSeries(true)
                  setSeriesId(seriesId) // 기존값 유지
                } else {
                  setSeriesId(e.target.value)
                  setShowNewSeries(false)
                }
              }}
              className={inputCls}
            >
              <option value="">— 없음 —</option>
              {seriesList.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
              <option value="__new__">+ 새 시리즈 추가…</option>
            </select>

            {/* 인라인 시리즈 추가 폼 */}
            {showNewSeries && (
              <div className="mt-2 p-4 border border-neutral-200 rounded-xl bg-neutral-50 space-y-3">
                <p className="text-xs font-medium text-neutral-500 uppercase tracking-widest">새 시리즈</p>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={newSeriesName}
                    onChange={(e) => setNewSeriesName(e.target.value)}
                    placeholder="시리즈명 (국문) *"
                    className={smallInputCls + ' w-full'}
                  />
                  <input
                    type="text"
                    value={newSeriesNameEn}
                    onChange={(e) => setNewSeriesNameEn(e.target.value)}
                    placeholder="Series Name (EN)"
                    className={smallInputCls + ' w-full'}
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleCreateSeries}
                    disabled={creatingSeries || !newSeriesName.trim()}
                    className="px-4 py-1.5 bg-neutral-800 text-white text-xs rounded-lg hover:bg-neutral-700 transition-colors disabled:opacity-40"
                  >
                    {creatingSeries ? '추가 중…' : '추가'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowNewSeries(false); setNewSeriesName(''); setNewSeriesNameEn('') }}
                    className="px-4 py-1.5 text-xs text-neutral-500 hover:text-neutral-700 border border-neutral-200 rounded-lg transition-colors"
                  >
                    취소
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 제작연도 */}
          <div>
            <FieldLabel>제작연도</FieldLabel>
            <input type="number" name="year" defaultValue={artwork?.year ?? ''} placeholder={String(new Date().getFullYear())} min={1900} max={new Date().getFullYear() + 1} className={cn(inputCls, 'w-32')} />
          </div>

        </div>
      </div>

      {/* ── 캔버스 규격 ─────────────────────────────────────────────────────── */}
      <div className="border border-neutral-100 rounded-xl p-5 space-y-4">
        <h2 className="text-xs font-medium text-neutral-500 uppercase tracking-widest">캔버스 규격</h2>

        {/* 호수 자동 입력 */}
        <div className="flex items-end gap-3 flex-wrap">
          <div>
            <FieldLabel>호수</FieldLabel>
            <select
              value={canvasNum}
              onChange={(e) => { setSizeUserEdited(false); setCanvasNum(e.target.value) }}
              className={cn(smallInputCls, 'w-24')}
            >
              <option value="">—</option>
              {CANVAS_NUMS.map((n) => <option key={n} value={String(n)}>{n}호</option>)}
            </select>
          </div>
          <div>
            <FieldLabel>형식</FieldLabel>
            <select
              value={canvasType}
              onChange={(e) => { setSizeUserEdited(false); setCanvasType(e.target.value as CanvasType | '') }}
              className={cn(smallInputCls, 'w-20')}
            >
              <option value="">—</option>
              {(['F','P','M','S'] as CanvasType[]).map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="text-neutral-300 text-lg mb-2">→</div>
          <div>
            <FieldLabel>가로 (cm)</FieldLabel>
            <input
              type="number"
              name="width"
              value={width}
              onChange={(e) => handleWidthChange(e.target.value)}
              placeholder="가로"
              min={0}
              step={0.1}
              className={cn(smallInputCls, 'w-24')}
            />
          </div>
          <div className="text-neutral-400 mb-2">×</div>
          <div>
            <FieldLabel>세로 (cm)</FieldLabel>
            <input
              type="number"
              name="height"
              value={height}
              onChange={(e) => handleHeightChange(e.target.value)}
              placeholder="세로"
              min={0}
              step={0.1}
              className={cn(smallInputCls, 'w-24')}
            />
          </div>
          {sizeLabel && (
            <p className="text-sm text-neutral-500 mb-2 font-light">
              {sizeLabel}{canvasNum && canvasType && !sizeUserEdited ? ')' : ''}
            </p>
          )}
        </div>
        <p className="text-xs text-neutral-400">호수/형식 선택 시 가로·세로가 자동 입력됩니다. 직접 수정하면 자동 입력이 초기화됩니다.</p>
      </div>

      {/* ── 재료 ────────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <FieldLabel>재료 (국문)</FieldLabel>
          <input type="text" name="medium" defaultValue={artwork?.medium ?? 'Oil on canvas'} className={inputCls} />
        </div>
        <div>
          <FieldLabel>재료 (영문)</FieldLabel>
          <input type="text" name="medium_en" defaultValue={artwork?.medium_en ?? ''} placeholder="Oil on canvas" className={inputCls} />
        </div>
      </div>

      {/* ── 가격 ────────────────────────────────────────────────────────────── */}
      <div className="border border-neutral-100 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-medium text-neutral-500 uppercase tracking-widest">가격</h2>
          <div className="flex items-center gap-2">
            <span className="text-xs text-neutral-400">가격 공개</span>
            <Toggle name="price_visible" checked={priceVisible} onChange={setPriceVisible} />
          </div>
        </div>

        <div className="flex items-end gap-4">
          {/* 호당 가격 (계산용) */}
          <div className="flex-1">
            <FieldLabel>호당 가격 (계산용)</FieldLabel>
            <div className="relative">
              <input
                type="number"
                inputMode="numeric"
                value={pricePerHo}
                onChange={(e) => { setPriceUserEdited(false); setPricePerHo(e.target.value) }}
                placeholder="예: 50000"
                min={0}
                step={10000}
                className={cn(inputCls, 'pr-16')}
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-neutral-400">원/호</span>
            </div>
            <p className="text-xs text-neutral-400 mt-1">호수 × 호당가격 = 작품가격 자동 계산 (저장 안 됨)</p>
          </div>

          <div className="text-neutral-300 text-lg mb-3">→</div>

          {/* 최종 가격 */}
          <div className="flex-1">
            <FieldLabel>작품 가격</FieldLabel>
            <div className="relative">
              <input
                type="number"
                name="price"
                value={price}
                onChange={(e) => handlePriceChange(e.target.value)}
                placeholder="직접 입력 가능"
                min={0}
                step={10000}
                className={cn(inputCls, 'pr-8')}
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-neutral-400">원</span>
            </div>
            {price && <p className="text-xs text-neutral-500 mt-1">{parseInt(price).toLocaleString('ko-KR')}원</p>}
          </div>
        </div>
      </div>

      {/* ── 전시 배정 ───────────────────────────────────────────────────────── */}
      <div className="border border-neutral-100 rounded-xl p-5 space-y-4">
        <h2 className="text-xs font-medium text-neutral-500 uppercase tracking-widest">전시 배정</h2>

        {exhibitionsList.length === 0 && !showNewExhibition ? (
          <p className="text-sm text-neutral-400">등록된 전시가 없습니다.</p>
        ) : (
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {exhibitionsList.map((ex) => (
              <label key={ex.id} className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-neutral-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedExhibitionIds.includes(ex.id)}
                  onChange={() => toggleExhibition(ex.id)}
                  className="w-4 h-4 rounded border-neutral-300 text-neutral-800 focus:ring-0"
                />
                <div className="min-w-0">
                  <p className="text-sm text-neutral-700 truncate">{ex.title}</p>
                  {ex.start_date && (
                    <p className="text-xs text-neutral-400">{ex.start_date.slice(0, 7)}{ex.end_date ? ` – ${ex.end_date.slice(0, 7)}` : ''}</p>
                  )}
                </div>
              </label>
            ))}
          </div>
        )}

        {/* 인라인 전시 추가 */}
        {showNewExhibition ? (
          <div className="border border-neutral-200 rounded-xl p-4 bg-neutral-50 space-y-3">
            <p className="text-xs font-medium text-neutral-500 uppercase tracking-widest">새 전시 추가</p>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={newEx.title}
                onChange={(e) => {
                  const title = e.target.value
                  setNewEx((prev) => ({ ...prev, title, slug: slugify(title) }))
                }}
                placeholder="전시명 (국문) *"
                className={smallInputCls + ' w-full'}
              />
              <input
                type="text"
                value={newEx.title_en}
                onChange={(e) => setNewEx((prev) => ({ ...prev, title_en: e.target.value }))}
                placeholder="Exhibition Title (EN)"
                className={smallInputCls + ' w-full'}
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <input
                type="text"
                value={newEx.venue}
                onChange={(e) => setNewEx((prev) => ({ ...prev, venue: e.target.value }))}
                placeholder="장소"
                className={smallInputCls + ' w-full'}
              />
              <input
                type="date"
                value={newEx.start_date}
                onChange={(e) => setNewEx((prev) => ({ ...prev, start_date: e.target.value }))}
                className={smallInputCls + ' w-full'}
              />
              <input
                type="date"
                value={newEx.end_date}
                onChange={(e) => setNewEx((prev) => ({ ...prev, end_date: e.target.value }))}
                className={smallInputCls + ' w-full'}
              />
            </div>
            <div>
              <p className="text-[10px] text-neutral-400 mb-1">슬러그 (자동생성, 수정 가능)</p>
              <input
                type="text"
                value={newEx.slug}
                onChange={(e) => setNewEx((prev) => ({ ...prev, slug: e.target.value }))}
                placeholder="exhibition-slug"
                className={smallInputCls + ' w-full font-mono text-xs'}
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleCreateExhibition}
                disabled={creatingExhibition || !newEx.title.trim()}
                className="px-4 py-1.5 bg-neutral-800 text-white text-xs rounded-lg hover:bg-neutral-700 transition-colors disabled:opacity-40"
              >
                {creatingExhibition ? '추가 중…' : '추가'}
              </button>
              <button
                type="button"
                onClick={() => { setShowNewExhibition(false); setNewEx({ title: '', title_en: '', venue: '', start_date: '', end_date: '', slug: '' }) }}
                className="px-4 py-1.5 text-xs text-neutral-500 hover:text-neutral-700 border border-neutral-200 rounded-lg transition-colors"
              >
                취소
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowNewExhibition(true)}
            className="text-xs text-neutral-500 hover:text-neutral-800 border border-dashed border-neutral-200 rounded-lg px-3 py-2 w-full transition-colors"
          >
            + 새 전시 추가
          </button>
        )}

        {selectedExhibitionIds.length > 0 && (
          <p className="text-xs text-neutral-400">{selectedExhibitionIds.length}개 전시에 배정됨</p>
        )}
      </div>

      {/* ── 설명 ────────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-6">
        <div>
          <FieldLabel>작품 설명 (국문)</FieldLabel>
          <textarea name="description" rows={6} defaultValue={artwork?.description ?? ''} placeholder="작품에 대한 설명을 입력하세요." className={textareaCls} />
        </div>
        <div>
          <FieldLabel>작품 설명 (영문)</FieldLabel>
          <textarea name="description_en" rows={6} defaultValue={artwork?.description_en ?? ''} placeholder="English description (optional)" className={textareaCls} />
          <p className="text-xs text-neutral-400 mt-1">비워두면 영문 페이지에서 국문 설명이 표시됩니다.</p>
        </div>
      </div>

      {/* ── 상태 토글 ───────────────────────────────────────────────────────── */}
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

      {/* ── 수상 이력 ───────────────────────────────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-medium text-neutral-700">수상 이력</h2>
          <button type="button" onClick={addAward} className="text-xs text-neutral-500 hover:text-neutral-800 border border-neutral-200 rounded-lg px-3 py-1.5 transition-colors">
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
              <AwardRow key={i} index={i} award={award} onChange={updateAwardField} onRemove={removeAward} />
            ))}
          </div>
        )}
      </div>

      {/* ── 하단 버튼 ───────────────────────────────────────────────────────── */}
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

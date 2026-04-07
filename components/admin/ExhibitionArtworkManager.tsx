'use client'

import { useState, useTransition } from 'react'
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  rectSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { saveExhibitionArtworks } from '@/lib/actions/exhibitions'
import { cn } from '@/lib/utils'
import type { Artwork } from '@/lib/types'

// ─── 정렬 가능한 선택 작품 카드 ──────────────────────────────────────────────

interface SortableArtworkCardProps {
  artwork: Artwork
  onRemove: (id: string) => void
}

function SortableArtworkCard({ artwork, onRemove }: SortableArtworkCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: artwork.id,
  })

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        'relative bg-white border border-neutral-200 rounded-xl overflow-hidden group',
        isDragging && 'opacity-50 shadow-xl z-10'
      )}
    >
      {/* 드래그 핸들 */}
      <div
        {...attributes}
        {...listeners}
        className="absolute top-2 left-2 z-10 bg-white/80 rounded-md p-1 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity touch-none"
      >
        <svg className="w-3.5 h-3.5 text-neutral-400" fill="currentColor" viewBox="0 0 24 24">
          <path d="M8 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM8 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM8 22a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM16 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM16 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM16 22a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
        </svg>
      </div>

      {/* 제거 버튼 */}
      <button
        type="button"
        onClick={() => onRemove(artwork.id)}
        className="absolute top-2 right-2 z-10 bg-white/80 rounded-md p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50 hover:text-red-500"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      <div className="aspect-[4/5] bg-neutral-50">
        {artwork.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={artwork.image_url} alt={artwork.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <svg className="w-8 h-8 text-neutral-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
      </div>
      <div className="p-2">
        <p className="text-xs font-medium text-neutral-700 truncate">{artwork.title}</p>
        {artwork.year && <p className="text-[10px] text-neutral-400">{artwork.year}</p>}
      </div>
    </div>
  )
}

// ─── 선택 가능한 전체 작품 카드 ──────────────────────────────────────────────

interface SelectableArtworkCardProps {
  artwork: Artwork
  selected: boolean
  onToggle: (id: string) => void
}

function SelectableArtworkCard({ artwork, selected, onToggle }: SelectableArtworkCardProps) {
  return (
    <button
      type="button"
      onClick={() => onToggle(artwork.id)}
      className={cn(
        'relative text-left rounded-xl overflow-hidden border-2 transition-all',
        selected
          ? 'border-neutral-800 shadow-md'
          : 'border-neutral-200 hover:border-neutral-400'
      )}
    >
      {/* 체크 뱃지 */}
      {selected && (
        <div className="absolute top-2 right-2 z-10 w-5 h-5 bg-neutral-800 rounded-full flex items-center justify-center">
          <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </div>
      )}
      <div className="aspect-[4/5] bg-neutral-50">
        {artwork.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={artwork.image_url} alt={artwork.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <svg className="w-8 h-8 text-neutral-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
      </div>
      <div className="p-2">
        <p className="text-xs font-medium text-neutral-700 truncate">{artwork.title}</p>
        {artwork.year && <p className="text-[10px] text-neutral-400">{artwork.year}</p>}
      </div>
    </button>
  )
}

// ─── 메인 컴포넌트 ────────────────────────────────────────────────────────────

interface Props {
  exhibitionId: string
  allArtworks: Artwork[]
  assignedArtworks: Artwork[]   // display_order 순으로 정렬된 상태
}

export function ExhibitionArtworkManager({ exhibitionId, allArtworks, assignedArtworks }: Props) {
  const [ordered, setOrdered] = useState<Artwork[]>(assignedArtworks)
  const [isPending, startTransition] = useTransition()
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const selectedIds = new Set(ordered.map((a) => a.id))

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIdx = ordered.findIndex((a) => a.id === active.id)
    const newIdx  = ordered.findIndex((a) => a.id === over.id)
    setOrdered(arrayMove(ordered, oldIdx, newIdx))
    setSaved(false)
  }

  function handleToggle(id: string) {
    setSaved(false)
    if (selectedIds.has(id)) {
      setOrdered((prev) => prev.filter((a) => a.id !== id))
    } else {
      const artwork = allArtworks.find((a) => a.id === id)
      if (artwork) setOrdered((prev) => [...prev, artwork])
    }
  }

  function handleRemove(id: string) {
    setOrdered((prev) => prev.filter((a) => a.id !== id))
    setSaved(false)
  }

  async function handleSave() {
    setError(null)
    startTransition(async () => {
      try {
        await saveExhibitionArtworks(exhibitionId, ordered.map((a) => a.id))
        setSaved(true)
      } catch (e) {
        setError(e instanceof Error ? e.message : '저장 실패')
      }
    })
  }

  return (
    <div className="space-y-8">

      {error && (
        <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-sm text-red-600">{error}</div>
      )}

      {/* ── 선택된 작품 (순서 드래그) ──────────────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-medium text-neutral-700">출품 작품 ({ordered.length}점)</h3>
            <p className="text-xs text-neutral-400 mt-0.5">드래그하여 전시 순서를 조정합니다.</p>
          </div>
          <button
            type="button"
            onClick={handleSave}
            disabled={isPending}
            className={cn(
              'px-4 py-2 text-sm rounded-lg transition-colors',
              saved
                ? 'bg-green-50 text-green-600 border border-green-200'
                : 'bg-neutral-800 text-white hover:bg-neutral-700',
              isPending && 'opacity-40 cursor-not-allowed'
            )}
          >
            {isPending ? '저장 중…' : saved ? '✓ 저장됨' : '순서 저장'}
          </button>
        </div>

        {ordered.length === 0 ? (
          <div className="py-8 border-2 border-dashed border-neutral-200 rounded-xl text-center text-sm text-neutral-400">
            아래에서 작품을 선택하세요.
          </div>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={ordered.map((a) => a.id)} strategy={rectSortingStrategy}>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                {ordered.map((artwork) => (
                  <SortableArtworkCard key={artwork.id} artwork={artwork} onRemove={handleRemove} />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>

      {/* ── 전체 작품 선택 ──────────────────────────────────────────────────── */}
      <div>
        <h3 className="text-sm font-medium text-neutral-700 mb-3">전체 작품에서 선택</h3>
        <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
          {allArtworks.map((artwork) => (
            <SelectableArtworkCard
              key={artwork.id}
              artwork={artwork}
              selected={selectedIds.has(artwork.id)}
              onToggle={handleToggle}
            />
          ))}
        </div>
        {allArtworks.length === 0 && (
          <p className="text-sm text-neutral-400 py-4 text-center">등록된 작품이 없습니다.</p>
        )}
      </div>

    </div>
  )
}

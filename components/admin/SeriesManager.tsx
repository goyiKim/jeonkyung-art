'use client'

import { useState, useTransition } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { createSeries, updateSeries, deleteSeries, reorderSeries } from '@/lib/actions/series'
import { cn } from '@/lib/utils'
import type { Series } from '@/lib/types'

// ─── 드래그 행 ───────────────────────────────────────────────────────────────

interface SortableRowProps {
  series: Series & { artworkCount: number }
  onEdit: (s: Series) => void
  onDelete: (s: Series) => void
}

function SortableRow({ series, onEdit, onDelete }: SortableRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: series.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'flex items-center gap-3 px-4 py-3 bg-white border-b border-neutral-100 last:border-b-0',
        isDragging && 'opacity-50 z-10 shadow-lg rounded-lg border border-neutral-200'
      )}
    >
      {/* 드래그 핸들 */}
      <button
        type="button"
        {...attributes}
        {...listeners}
        className="text-neutral-300 hover:text-neutral-500 cursor-grab active:cursor-grabbing shrink-0 touch-none"
        aria-label="드래그하여 순서 변경"
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
          <path d="M8 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM8 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM8 22a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM16 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM16 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM16 22a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
        </svg>
      </button>

      {/* 이름 */}
      <div className="flex-1 min-w-0">
        <p className="text-sm text-neutral-800 truncate">{series.name}</p>
        {series.name_en && (
          <p className="text-xs text-neutral-400 truncate">{series.name_en}</p>
        )}
      </div>

      {/* 작품 수 */}
      <span className="text-xs text-neutral-400 shrink-0 w-14 text-right">
        {series.artworkCount}점
      </span>

      {/* 액션 */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={() => onEdit(series)}
          className="text-xs text-neutral-400 hover:text-neutral-700 transition-colors"
        >
          수정
        </button>
        <button
          type="button"
          onClick={() => onDelete(series)}
          className="text-xs text-neutral-400 hover:text-red-500 transition-colors"
        >
          삭제
        </button>
      </div>
    </div>
  )
}

// ─── 인라인 편집 폼 ───────────────────────────────────────────────────────────

interface EditFormProps {
  initial?: Series
  onSave: (fd: FormData) => Promise<void>
  onCancel: () => void
  saving: boolean
}

function EditForm({ initial, onSave, onCancel, saving }: EditFormProps) {
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    await onSave(fd)
  }

  const inputCls = 'w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm text-neutral-800 placeholder-neutral-300 focus:outline-none focus:border-neutral-500 transition-colors'

  return (
    <form onSubmit={handleSubmit} className="p-4 bg-neutral-50 border border-neutral-200 rounded-xl space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] font-medium text-neutral-400 uppercase tracking-widest mb-1">
            이름 (국문) <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            name="name"
            defaultValue={initial?.name}
            required
            autoFocus
            placeholder="색면"
            className={inputCls}
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-neutral-400 uppercase tracking-widest mb-1">
            이름 (영문)
          </label>
          <input
            type="text"
            name="name_en"
            defaultValue={initial?.name_en ?? ''}
            placeholder="Color Field"
            className={inputCls}
          />
        </div>
      </div>
      <div>
        <label className="block text-[11px] font-medium text-neutral-400 uppercase tracking-widest mb-1">
          설명
        </label>
        <input
          type="text"
          name="description"
          defaultValue={initial?.description ?? ''}
          placeholder="시리즈에 대한 간단한 설명"
          className={inputCls}
        />
      </div>
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-3 py-1.5 text-sm text-neutral-500 hover:text-neutral-700 transition-colors"
        >
          취소
        </button>
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-1.5 bg-neutral-800 text-white text-sm rounded-lg hover:bg-neutral-700 transition-colors disabled:opacity-40"
        >
          {saving ? '저장 중…' : initial ? '수정 저장' : '추가'}
        </button>
      </div>
    </form>
  )
}

// ─── 메인 컴포넌트 ────────────────────────────────────────────────────────────

interface Props {
  initialSeries: (Series & { artworkCount: number })[]
}

export function SeriesManager({ initialSeries }: Props) {
  const [items, setItems] = useState(initialSeries)
  const [editingId, setEditingId] = useState<string | 'new' | null>(null)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  // 드래그 종료 → 순서 업데이트
  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIndex = items.findIndex((s) => s.id === active.id)
    const newIndex  = items.findIndex((s) => s.id === over.id)
    const newItems  = arrayMove(items, oldIndex, newIndex)
    setItems(newItems)

    startTransition(async () => {
      try {
        await reorderSeries(newItems.map((s) => s.id))
      } catch (e) {
        setError(e instanceof Error ? e.message : '순서 저장 실패')
        setItems(items) // 롤백
      }
    })
  }

  // 삭제
  async function handleDelete(s: Series & { artworkCount: number }) {
    const msg = s.artworkCount > 0
      ? `"${s.name}" 시리즈를 삭제하면 소속 작품 ${s.artworkCount}점의 시리즈가 해제됩니다.\n계속하시겠습니까?`
      : `"${s.name}" 시리즈를 삭제하시겠습니까?`
    if (!confirm(msg)) return

    startTransition(async () => {
      try {
        await deleteSeries(s.id)
        setItems((prev) => prev.filter((item) => item.id !== s.id))
      } catch (e) {
        setError(e instanceof Error ? e.message : '삭제 실패')
      }
    })
  }

  // 수정 저장
  async function handleUpdate(id: string, fd: FormData) {
    setError(null)
    startTransition(async () => {
      try {
        await updateSeries(id, fd)
        setItems((prev) =>
          prev.map((s) =>
            s.id === id
              ? { ...s, name: fd.get('name') as string, name_en: (fd.get('name_en') as string) || null }
              : s
          )
        )
        setEditingId(null)
      } catch (e) {
        setError(e instanceof Error ? e.message : '수정 실패')
      }
    })
  }

  // 새 시리즈 추가
  async function handleCreate(fd: FormData) {
    setError(null)
    startTransition(async () => {
      try {
        await createSeries(fd)
        setEditingId(null)
        // 서버에서 revalidate → 페이지 새로고침 트리거됨 (Next.js)
      } catch (e) {
        setError(e instanceof Error ? e.message : '추가 실패')
      }
    })
  }

  return (
    <div className="max-w-2xl space-y-5">

      {error && (
        <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* 목록 */}
      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
        {items.length === 0 && editingId !== 'new' ? (
          <div className="py-10 text-center text-sm text-neutral-400">
            등록된 시리즈가 없습니다.
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={items.map((s) => s.id)} strategy={verticalListSortingStrategy}>
              {items.map((s) =>
                editingId === s.id ? (
                  <div key={s.id} className="border-b border-neutral-100 last:border-b-0">
                    <EditForm
                      initial={s}
                      onSave={(fd) => handleUpdate(s.id, fd)}
                      onCancel={() => setEditingId(null)}
                      saving={isPending}
                    />
                  </div>
                ) : (
                  <SortableRow
                    key={s.id}
                    series={s}
                    onEdit={() => setEditingId(s.id)}
                    onDelete={() => handleDelete(s)}
                  />
                )
              )}
            </SortableContext>
          </DndContext>
        )}
      </div>

      {/* 새 시리즈 추가 */}
      {editingId === 'new' ? (
        <EditForm
          onSave={handleCreate}
          onCancel={() => setEditingId(null)}
          saving={isPending}
        />
      ) : (
        <button
          type="button"
          onClick={() => setEditingId('new')}
          className="w-full py-2.5 border-2 border-dashed border-neutral-200 rounded-xl text-sm text-neutral-400 hover:border-neutral-400 hover:text-neutral-600 transition-colors"
        >
          + 새 시리즈 추가
        </button>
      )}
    </div>
  )
}

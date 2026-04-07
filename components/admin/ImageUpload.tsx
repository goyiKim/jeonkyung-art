'use client'

import { useCallback, useRef, useState } from 'react'
import { uploadArtworkImage } from '@/lib/actions/upload'

interface Props {
  artworkId: string
  currentUrl?: string | null
  onUpload: (url: string) => void
}

export function ImageUpload({ artworkId, currentUrl, onUpload }: Props) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentUrl ?? null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const upload = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('이미지 파일만 업로드 가능합니다.')
      return
    }
    if (file.size > 20 * 1024 * 1024) {
      setError('파일 크기는 20MB 이하여야 합니다.')
      return
    }

    setUploading(true)
    setError(null)
    setPreviewUrl(URL.createObjectURL(file))

    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('artworkId', artworkId)

      const publicUrl = await uploadArtworkImage(fd)
      onUpload(publicUrl)
    } catch (e) {
      setError(e instanceof Error ? e.message : '업로드 실패')
      setPreviewUrl(currentUrl ?? null)
    } finally {
      setUploading(false)
    }
  }, [artworkId, currentUrl, onUpload])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) upload(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) upload(file)
  }

  return (
    <div className="space-y-2">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        className={[
          'relative w-full rounded-xl border-2 border-dashed transition-colors cursor-pointer overflow-hidden aspect-[4/3]',
          isDragging ? 'border-neutral-500 bg-neutral-50' : 'border-neutral-200 hover:border-neutral-400',
        ].join(' ')}
      >
        {previewUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={previewUrl} alt="작품 이미지 미리보기" className="w-full h-full object-contain" />
            <div className="absolute inset-0 bg-black/0 hover:bg-black/20 transition-colors flex items-center justify-center opacity-0 hover:opacity-100">
              <span className="bg-white/90 text-neutral-700 text-xs font-medium px-3 py-1.5 rounded-lg">이미지 변경</span>
            </div>
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-neutral-400">
            <svg className="w-10 h-10 text-neutral-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-sm text-neutral-400">드래그하거나 클릭하여 업로드</p>
            <p className="text-xs text-neutral-300">JPG, PNG, WEBP · 최대 20MB</p>
          </div>
        )}

        {uploading && (
          <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
            <div className="flex flex-col items-center gap-2">
              <svg className="animate-spin h-6 w-6 text-neutral-400" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              <p className="text-xs text-neutral-500">업로드 중…</p>
            </div>
          </div>
        )}
      </div>

      {error && <p className="text-xs text-red-500">{error}</p>}

      {previewUrl && !uploading && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            setPreviewUrl(null)
            onUpload('')
            if (inputRef.current) inputRef.current.value = ''
          }}
          className="text-xs text-neutral-400 hover:text-red-500 transition-colors"
        >
          이미지 제거
        </button>
      )}

      <input ref={inputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
    </div>
  )
}

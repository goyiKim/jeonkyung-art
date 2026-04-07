'use client'

import { useState, useTransition } from 'react'
import { toggleExhibitionPublic } from '@/lib/actions/exhibitions'

interface Props {
  id: string
  isPublic: boolean
}

export function ExhibitionPublicToggle({ id, isPublic: initialIsPublic }: Props) {
  const [isPublic, setIsPublic] = useState(initialIsPublic)
  const [, startTransition] = useTransition()

  function handleToggle() {
    const next = !isPublic
    setIsPublic(next)
    startTransition(async () => {
      try {
        await toggleExhibitionPublic(id, next)
      } catch {
        setIsPublic(!next) // 롤백
      }
    })
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      title={isPublic ? '공개 중 (클릭하여 비공개)' : '비공개 (클릭하여 공개)'}
      className="flex items-center gap-1.5 text-[11px] transition-colors"
    >
      <span
        className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
          isPublic ? 'bg-neutral-800' : 'bg-neutral-200'
        }`}
      >
        <span
          className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
            isPublic ? 'translate-x-[14px]' : 'translate-x-[2px]'
          }`}
        />
      </span>
      <span className={isPublic ? 'text-neutral-700' : 'text-neutral-400'}>
        {isPublic ? '공개' : '비공개'}
      </span>
    </button>
  )
}

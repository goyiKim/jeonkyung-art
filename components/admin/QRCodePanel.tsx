'use client'

import { useState } from 'react'
import QRCode from 'qrcode'
import { saveExhibitionQrUrl } from '@/lib/actions/exhibitions'

interface Props {
  exhibitionId: string
  slug: string
  siteUrl: string
  existingQrUrl?: string | null
}

export function QRCodePanel({ exhibitionId, slug, siteUrl, existingQrUrl }: Props) {
  const publicUrl = `${siteUrl}/exhibition/${slug}`
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleGenerate() {
    setGenerating(true)
    setError(null)
    try {
      const dataUrl = await QRCode.toDataURL(publicUrl, {
        width: 512,
        margin: 2,
        color: { dark: '#1a1a1a', light: '#ffffff' },
        errorCorrectionLevel: 'H',
      })
      setQrDataUrl(dataUrl)

      // Storage에 저장하지 않고 data URL을 exhibitions.qr_url에 바로 저장
      await saveExhibitionQrUrl(exhibitionId, dataUrl)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'QR 코드 생성에 실패했습니다.')
    } finally {
      setGenerating(false)
    }
  }

  // 다운로드
  function handleDownload() {
    const url = qrDataUrl ?? existingQrUrl
    if (!url) return
    const a = document.createElement('a')
    a.href = url
    a.download = `qr-${slug}.png`
    a.click()
  }

  const displayUrl = qrDataUrl ?? existingQrUrl

  return (
    <div className="bg-white border border-neutral-200 rounded-xl p-5">
      <h3 className="text-sm font-medium text-neutral-700 mb-4">QR 코드</h3>

      {/* URL 미리보기 */}
      <div className="flex items-center gap-2 mb-4 bg-neutral-50 rounded-lg px-3 py-2">
        <svg className="w-4 h-4 text-neutral-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
        </svg>
        <a
          href={publicUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-neutral-600 hover:text-neutral-900 truncate"
        >
          {publicUrl}
        </a>
      </div>

      {/* QR 이미지 */}
      {displayUrl && (
        <div className="flex justify-center mb-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={displayUrl}
            alt={`QR Code for ${slug}`}
            className="w-40 h-40 border border-neutral-100 rounded-lg"
          />
        </div>
      )}

      {error && <p className="text-xs text-red-500 mb-3">{error}</p>}

      {/* 버튼 */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleGenerate}
          disabled={generating}
          className="flex-1 py-2 border border-neutral-200 rounded-lg text-sm text-neutral-600 hover:border-neutral-400 transition-colors disabled:opacity-40"
        >
          {generating ? '생성 중…' : displayUrl ? 'QR 재생성' : 'QR 생성'}
        </button>
        {displayUrl && (
          <button
            type="button"
            onClick={handleDownload}
            className="flex-1 py-2 bg-neutral-800 text-white text-sm rounded-lg hover:bg-neutral-700 transition-colors"
          >
            PNG 다운로드
          </button>
        )}
      </div>
    </div>
  )
}

'use client'

import { useState, useEffect, useCallback } from 'react'
import QRCode from 'qrcode'
import { saveArtworkQrUrl } from '@/lib/actions/artworks'

interface ArtworkInfo {
  id: string
  title: string
  width: number | null
  height: number | null
  price: number | null
  price_visible: boolean
  qr_url?: string | null
}

// ─── PNG 다운로드용 캔버스 렌더링 ─────────────────────────────────────────────

async function buildDownloadCanvas(artwork: ArtworkInfo, qrDataUrl: string, publicUrl: string): Promise<HTMLCanvasElement> {
  const QR_SIZE = 280
  const CANVAS_W = 400
  const PADDING = (CANVAS_W - QR_SIZE) / 2  // 60

  const lines: { text: string; font: string; color: string }[] = [
    { text: artwork.title, font: 'bold 18px "Helvetica Neue", Arial, sans-serif', color: '#1a1a1a' },
  ]
  if (artwork.width && artwork.height) {
    lines.push({ text: `${artwork.width} × ${artwork.height} cm`, font: '14px "Helvetica Neue", Arial, sans-serif', color: '#666666' })
  }
  if (artwork.price_visible && artwork.price) {
    lines.push({ text: `${artwork.price.toLocaleString('ko-KR')}원`, font: '14px "Helvetica Neue", Arial, sans-serif', color: '#666666' })
  }

  const LINE_H = 24
  const GAP_AFTER_QR = 24
  const GAP_BEFORE_ARTIST = 16
  const ARTIST_H = 42
  const BOTTOM_PAD = 32
  const TOP_PAD = 40

  const totalH = TOP_PAD + QR_SIZE + GAP_AFTER_QR + lines.length * LINE_H + GAP_BEFORE_ARTIST + ARTIST_H + BOTTOM_PAD

  const canvas = document.createElement('canvas')
  canvas.width = CANVAS_W
  canvas.height = totalH

  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, CANVAS_W, totalH)

  // QR 이미지 (저장된 data URL 사용)
  const qrImg = new Image()
  await new Promise<void>((resolve, reject) => {
    qrImg.onload = () => resolve()
    qrImg.onerror = reject
    qrImg.src = qrDataUrl
  })
  ctx.drawImage(qrImg, PADDING, TOP_PAD, QR_SIZE, QR_SIZE)

  // 텍스트 (가운데 정렬)
  ctx.textAlign = 'center'
  const cx = CANVAS_W / 2
  let y = TOP_PAD + QR_SIZE + GAP_AFTER_QR + 16

  for (const { text, font, color } of lines) {
    ctx.font = font
    ctx.fillStyle = color
    ctx.fillText(text, cx, y)
    y += LINE_H
  }

  // 구분선
  y += GAP_BEFORE_ARTIST - 8
  ctx.strokeStyle = '#e5e5e5'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(PADDING, y)
  ctx.lineTo(CANVAS_W - PADDING, y)
  ctx.stroke()
  y += 20

  ctx.font = '14px "Helvetica Neue", Arial, sans-serif'
  ctx.fillStyle = '#888888'
  ctx.fillText('전경  ·  Jeon Kyung', cx, y)
  y += 18

  ctx.font = '10px "Courier New", monospace'
  ctx.fillStyle = '#bbbbbb'
  ctx.fillText(publicUrl, cx, y)

  return canvas
}

// ─── QR 패널 핵심 로직 (공유) ─────────────────────────────────────────────────

interface QRPanelCoreProps {
  artwork: ArtworkInfo
}

function useQRPanel(artwork: ArtworkInfo) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(artwork.qr_url ?? null)
  const [publicUrl, setPublicUrl] = useState<string>('')
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 기존 qr_url이 있으면 공개 URL도 표시용으로 구성
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setPublicUrl(`${window.location.origin}/works/${artwork.id}`)
    }
  }, [artwork.id])

  const handleGenerate = useCallback(async () => {
    setGenerating(true)
    setError(null)
    try {
      const origin = window.location.origin
      const url = `${origin}/works/${artwork.id}`
      const dataUrl = await QRCode.toDataURL(url, {
        width: 512,
        margin: 2,
        color: { dark: '#1a1a1a', light: '#ffffff' },
        errorCorrectionLevel: 'H',
      })
      setQrDataUrl(dataUrl)
      setPublicUrl(url)
      await saveArtworkQrUrl(artwork.id, dataUrl)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'QR 코드 생성에 실패했습니다.')
    } finally {
      setGenerating(false)
    }
  }, [artwork.id])

  const handleDownload = useCallback(async () => {
    if (!qrDataUrl) return
    const canvas = await buildDownloadCanvas(artwork, qrDataUrl, publicUrl)
    const link = document.createElement('a')
    link.download = `${artwork.title}_QR.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }, [artwork, qrDataUrl, publicUrl])

  return { qrDataUrl, publicUrl, generating, error, handleGenerate, handleDownload }
}

// ─── 모달 (작품 목록 페이지용) ───────────────────────────────────────────────

interface ModalProps {
  artwork: ArtworkInfo
  onClose: () => void
}

export function ArtworkQRModal({ artwork, onClose }: ModalProps) {
  const { qrDataUrl, publicUrl, generating, error, handleGenerate, handleDownload } = useQRPanel(artwork)

  // ESC 닫기
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      <div
        className="relative bg-white rounded-2xl shadow-2xl w-80 p-6 flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 헤더 */}
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium text-neutral-800">QR 코드</h2>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center text-neutral-400 hover:text-neutral-700 transition-colors rounded-full hover:bg-neutral-100"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* URL */}
        <div className="flex items-center gap-2 bg-neutral-50 rounded-lg px-3 py-2">
          <svg className="w-4 h-4 text-neutral-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
          </svg>
          <span className="text-xs text-neutral-500 truncate font-mono">{publicUrl || `…/works/${artwork.id}`}</span>
        </div>

        {/* QR 미리보기 */}
        {qrDataUrl && (
          <div className="flex justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrDataUrl} alt="QR 코드" className="w-40 h-40 border border-neutral-100 rounded-lg" />
          </div>
        )}

        {error && <p className="text-xs text-red-500">{error}</p>}

        {/* 버튼 */}
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="flex-1 py-2 border border-neutral-200 rounded-lg text-sm text-neutral-600 hover:border-neutral-400 transition-colors disabled:opacity-40"
            >
              {generating ? '생성 중…' : qrDataUrl ? 'QR 재생성' : 'QR 생성'}
            </button>
            {qrDataUrl && (
              <button
                type="button"
                onClick={handleDownload}
                className="flex-1 py-2 bg-neutral-800 text-white text-sm rounded-lg hover:bg-neutral-700 transition-colors"
              >
                PNG 다운로드
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 text-sm text-neutral-400 hover:text-neutral-600 transition-colors"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── 인라인 섹션 (작품 수정 페이지용) ────────────────────────────────────────

interface SectionProps {
  artwork: ArtworkInfo
}

export function ArtworkQRSection({ artwork }: SectionProps) {
  const { qrDataUrl, publicUrl, generating, error, handleGenerate, handleDownload } = useQRPanel(artwork)

  return (
    <div className="bg-white border border-neutral-200 rounded-xl p-5">
      <h3 className="text-sm font-medium text-neutral-700 mb-4">QR 코드</h3>

      {/* URL */}
      <div className="flex items-center gap-2 mb-4 bg-neutral-50 rounded-lg px-3 py-2">
        <svg className="w-4 h-4 text-neutral-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
        </svg>
        <span className="text-xs text-neutral-500 truncate font-mono">{publicUrl || `…/works/${artwork.id}`}</span>
      </div>

      {/* QR 미리보기 */}
      {qrDataUrl && (
        <div className="flex justify-center mb-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qrDataUrl} alt="QR 코드" className="w-40 h-40 border border-neutral-100 rounded-lg" />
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
          {generating ? '생성 중…' : qrDataUrl ? 'QR 재생성' : 'QR 생성'}
        </button>
        {qrDataUrl && (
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

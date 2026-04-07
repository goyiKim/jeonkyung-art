import type { Artwork } from '@/lib/types'

interface Props {
  artwork: Artwork
}

export function ArtworkCard({ artwork }: Props) {
  return (
    <div className="group break-inside-avoid">
      {artwork.image_url && (
        <div className="overflow-hidden bg-neutral-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={artwork.image_url}
            alt={artwork.title}
            className="w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      )}
      <div className="pt-2 pb-4">
        <p className="text-sm text-neutral-800">{artwork.title}</p>
        {artwork.title_en && (
          <p className="text-xs text-neutral-400">{artwork.title_en}</p>
        )}
        <p className="text-xs text-neutral-400 mt-0.5">
          {artwork.year && `${artwork.year} · `}
          {artwork.medium}
          {artwork.width && artwork.height && ` · ${artwork.width}×${artwork.height}cm`}
        </p>
        {artwork.is_sold && (
          <span className="text-xs text-neutral-400 italic">Sold</span>
        )}
      </div>
    </div>
  )
}

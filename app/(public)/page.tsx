import { createClient } from '@/lib/supabase/server'
import type { Artwork } from '@/lib/types'

export const revalidate = 60

export default async function HomePage() {
  const supabase = createClient()

  const { data: artworks } = await supabase
    .from('artworks')
    .select('*, series(*)')
    .eq('is_published', true)
    .order('order_index', { ascending: true })

  return (
    <main className="min-h-screen bg-white">
      {/* Hero */}
      <section className="flex flex-col items-center justify-center py-24 px-6 text-center">
        <h1 className="text-4xl font-light tracking-widest text-neutral-800 mb-2">전경</h1>
        <p className="text-sm tracking-[0.3em] text-neutral-500 uppercase">Jeon Kyung</p>
        <p className="mt-4 text-base text-neutral-600 font-light">유화 · 색면 추상</p>
      </section>

      {/* Gallery */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
          {(artworks as Artwork[])?.map((artwork) => (
            <div key={artwork.id} className="break-inside-avoid group">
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
                <p className="text-xs text-neutral-400 mt-0.5">
                  {artwork.year && `${artwork.year} · `}
                  {artwork.medium}
                  {artwork.width && artwork.height && ` · ${artwork.width}×${artwork.height}cm`}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}

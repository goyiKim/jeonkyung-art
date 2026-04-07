import Link from 'next/link'
import type { Artwork } from '@/lib/types'

interface Props {
  artworks: Artwork[]
}

export function ArtworkTable({ artworks }: Props) {
  return (
    <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-neutral-100 bg-neutral-50">
            <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase tracking-wide">제목</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase tracking-wide">연도</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase tracking-wide">재료</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase tracking-wide">공개</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          {artworks.map((artwork) => (
            <tr key={artwork.id} className="hover:bg-neutral-50">
              <td className="px-4 py-3 text-neutral-800">{artwork.title}</td>
              <td className="px-4 py-3 text-neutral-500">{artwork.year ?? '—'}</td>
              <td className="px-4 py-3 text-neutral-500 text-xs">{artwork.medium ?? '—'}</td>
              <td className="px-4 py-3">
                <span className={`inline-block w-2 h-2 rounded-full ${artwork.is_published ? 'bg-green-400' : 'bg-neutral-300'}`} />
              </td>
              <td className="px-4 py-3 text-right">
                <Link href={`/admin/artworks/${artwork.id}`} className="text-xs text-neutral-400 hover:text-neutral-700">
                  수정
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {artworks.length === 0 && (
        <div className="py-12 text-center text-sm text-neutral-400">등록된 작품이 없습니다.</div>
      )}
    </div>
  )
}

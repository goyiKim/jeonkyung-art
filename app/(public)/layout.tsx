import { Suspense } from 'react'
import { Header } from '@/components/public/Header'

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Pretendard Variable font — Korean typography */}
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link
        rel="stylesheet"
        href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
      />

      {/* useSearchParams() requires Suspense boundary */}
      <Suspense fallback={<div className="h-14" />}>
        <Header />
      </Suspense>

      {/* pt-14 compensates for fixed header height */}
      <div className="pt-14">{children}</div>
    </>
  )
}

export default function ExhibitionLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Pretendard variable font — Korean gallery page */}
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link
        rel="stylesheet"
        href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
      />
      {children}
    </>
  )
}

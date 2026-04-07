import { ExhibitionForm } from '@/components/admin/ExhibitionForm'

export default function NewExhibitionPage() {
  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-lg font-medium text-neutral-800">전시 등록</h1>
        <p className="text-sm text-neutral-400 mt-0.5">새 전시 정보를 입력하세요.</p>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl p-6">
        <ExhibitionForm />
      </div>
    </div>
  )
}

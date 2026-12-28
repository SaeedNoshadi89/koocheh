'use client'

import { Search } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { searchHref, type Filters } from '@/lib/search'

export function SearchBox({ base, large }: { base?: Filters; large?: boolean }) {
  const router = useRouter()
  return (
    <form
      role="search"
      className="relative"
      onSubmit={(e) => {
        e.preventDefault()
        const q = String(new FormData(e.currentTarget).get('q') ?? '')
        router.push(searchHref({ ...base, q }))
      }}
    >
      <input
        type="search" name="q" defaultValue={base?.q} aria-label="جست‌وجو در آگهی‌ها" enterKeyHint="search" autoComplete="off"
        placeholder={large ? 'مثلاً دوچرخه، مبل، لپ‌تاپ' : 'جست‌وجو در آگهی‌ها'}
        className={`field [&::-webkit-search-cancel-button]:hidden ${large ? 'h-15 ps-5 pe-32 text-lg' : 'h-11 pe-12'}`}
      />
      {large ? (
        <button className="btn btn-main absolute inset-y-2 end-2"><Search size={19} aria-hidden /> بگرد</button>
      ) : (
        <button aria-label="جست‌وجو" className="absolute inset-y-0 end-0 grid w-11 place-items-center text-plaque"><Search size={20} aria-hidden /></button>
      )}
    </form>
  )
}

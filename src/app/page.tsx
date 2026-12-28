import Link from 'next/link'
import { HomeLatest } from '@/components/HomeLatest'
import { SearchBox } from '@/components/SearchBox'
import { categories, hoods, tones } from '@/data/catalog'
import { searchHref } from '@/lib/search'

export default function Home() {
  return (
    <>
      <section className="grid border-b border-line lg:grid-cols-[1fr_1.05fr]">
        <div className="flex flex-col justify-center gap-7 px-4 py-10 md:px-6 md:py-16 lg:ms-[max(0px,calc((100vw-1240px)/2))] lg:py-20 lg:pe-14">
          <h1 className="font-sign text-[34px] leading-[1.3] min-[390px]:text-[37px] md:text-[52px]">چیزی که می‌خواهی<br />شاید سر همین کوچه باشد</h1>
          <SearchBox large />
          <p className="text-slate">نو و دست‌دوم، از آدم‌هایی که چند خیابان آن‌طرف‌ترند.</p>
        </div>
        <nav aria-label="محله‌ها" className="brickwork grid place-content-center px-4 py-8 lg:px-10">
          <ul className="flex max-w-xl flex-wrap justify-center gap-x-3 gap-y-3.5 md:gap-x-5 md:gap-y-6">
            {hoods.map((h) => (
              <li key={h.id}>
                <Link href={searchHref({ hood: [h.id] })} className="plaque px-4 py-2 text-lg transition-transform hover:-translate-y-0.5 md:px-6 md:py-2.5 md:text-[26px]">{h.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      <div className="shell">
        <section className="mt-12 md:mt-16">
          <h2 className="sign-title mb-5">دنبال چه هستی؟</h2>
          <ul className="grid grid-cols-4 gap-x-3 gap-y-5 lg:grid-cols-8 lg:gap-x-5">
            {categories.map((c, i) => (
              <li key={c.id}>
                <Link href={searchHref({ cat: c.id })} className="group grid justify-items-center gap-2 text-center text-[13px] leading-5 font-medium hover:text-plaque md:text-[15px]">
                  <span className="grid aspect-square w-full place-items-center rounded-photo" style={{ backgroundColor: tones[i] }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/items/${c.image}.webp`} alt="" width={256} height={256} loading="lazy" className="h-auto w-[72%]" />
                  </span>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-14 md:mt-20">
          <div className="mb-5 flex items-baseline justify-between gap-4">
            <h2 className="sign-title">تازه رسیده‌ها</h2>
            <Link href="/search" className="font-semibold text-plaque underline-offset-4 hover:underline">همه آگهی‌ها</Link>
          </div>
          <HomeLatest />
        </section>
      </div>
    </>
  )
}

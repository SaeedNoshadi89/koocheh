'use client'

import { ImagePlus, Star, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { categories, conditions, hoods, tones } from '@/data/catalog'
import { formatNumber, priceInWords } from '@/lib/format'
import { toStoredPhoto } from '@/lib/images'
import { getDraft, publish, saveDraft, useReady } from '@/lib/store'
import type { CategoryId, Draft, HoodId, Listing } from '@/lib/types'
import { emptyDraft, LIMITS, validateStep, type DraftErrors } from '@/lib/validate'
import { ListingCard } from './ListingCard'
import { PriceInput } from './PriceInput'
import { storageFailed, toast } from './Toasts'

const steps = ['دسته', 'مشخصات', 'عکس', 'بازبینی']

export function PostWizard() {
  // Mount the form only once the stored draft can be read.
  return useReady() ? <Form /> : <div role="status" aria-label="در حال بارگذاری" className="shell pt-8"><div className="h-96 rounded-photo bg-wall" /></div>
}

function toListing(d: Draft, photos: string[], id: string): Listing {
  const fields = categories.find((c) => c.id === d.category)?.fields ?? []
  return {
    id,
    title: d.title.trim(),
    description: d.description.trim(),
    category: d.category as CategoryId,
    hood: d.hood as HoodId,
    price: d.negotiable ? null : Number(d.price),
    condition: d.condition || 'used',
    swap: d.swap,
    attrs: fields.flatMap((label) => (d.attrs[label]?.trim() ? [{ label, value: d.attrs[label].trim() }] : [])),
    photos: photos.map((src) => ({ kind: 'upload', src })),
    sellerId: 'me',
    createdAt: Date.now(),
  }
}

function Field({ label, hint, error, children }: {
  label: string
  hint?: React.ReactNode
  error?: string
  children: (a11y: { 'aria-invalid': boolean; 'aria-describedby': string }) => React.ReactNode
}) {
  const id = `note-${label.replaceAll(' ', '-')}`
  return (
    <div>
      <label className="grid gap-1.5 font-semibold">{label}{children({ 'aria-invalid': !!error, 'aria-describedby': id })}</label>
      <p id={id} className={`mt-1 min-h-6 text-sm ${error ? 'text-brick' : 'text-slate'}`}>{error ?? hint}</p>
    </div>
  )
}

function Form() {
  const router = useRouter()
  const [draft, setDraft] = useState<Draft>(() => {
    const d = getDraft()
    // Photos are not kept in the draft, so never resume past the photo step.
    return d ? { ...d, step: Math.min(d.step, 2) } : emptyDraft
  })
  const [photos, setPhotos] = useState<string[]>([])
  const [errors, setErrors] = useState<DraftErrors>({})
  // Counts failed tries to continue; focus moves only then, never while someone is correcting a field.
  const [attempts, setAttempts] = useState(0)
  const [busy, setBusy] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const { step } = draft

  useEffect(() => {
    if (attempts) form.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"] input')?.focus()
  }, [attempts])

  const update = (p: Partial<Draft>) => {
    const next = { ...draft, ...p }
    setDraft(next)
    saveDraft(next)
  }
  const edit = (p: Partial<Draft>) => {
    update(p)
    const left = { ...errors }
    for (const k of Object.keys(p)) delete left[k as keyof DraftErrors]
    if ('negotiable' in p) delete left.price
    if (Object.keys(left).length !== Object.keys(errors).length) setErrors(left)
  }
  const goTo = (n: number) => {
    setErrors({})
    update({ step: n })
    window.scrollTo({ top: 0 })
    title.current?.focus()
  }

  const next = () => {
    const found = validateStep(draft, step)
    if (Object.keys(found).length) {
      setErrors(found)
      setAttempts((n) => n + 1)
      return
    }
    if (step < 3) return goTo(step + 1)
    const id = `my-${Date.now().toString(36)}`
    if (!publish(toListing(draft, photos, id))) return storageFailed()
    toast('آگهی منتشر شد')
    router.push(`/listing/${id}`)
  }

  const addPhotos = async (files: FileList | null) => {
    if (!files?.length) return
    const room = LIMITS.photos - photos.length
    // FileList is live and empties when the input is reset, so copy it first.
    const chosen = [...files]
    const images = chosen.filter((f) => f.type.startsWith('image/') && f.size <= LIMITS.photoBytes)
    setBusy(true)
    const results = await Promise.allSettled(images.slice(0, room).map(toStoredPhoto))
    setBusy(false)
    const good = results.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []))
    setPhotos((p) => [...new Set([...p, ...good])])
    if (chosen.length > good.length) toast('بعضی فایل‌ها اضافه نشدند: فقط عکس، هر کدام تا ۱۰ مگابایت و در مجموع ۵ عدد.', true)
  }

  const fields = categories.find((c) => c.id === draft.category)?.fields ?? []

  return (
    <form ref={form} noValidate className="mx-auto max-w-3xl px-4 pt-8 md:px-6" onSubmit={(e) => { e.preventDefault(); next() }}>
      <h1 ref={title} tabIndex={-1} className="sign-title outline-none">ثبت آگهی</h1>
      <ol aria-label="مراحل" className="mt-4 mb-8 grid grid-cols-4 gap-2 text-sm">
        {steps.map((s, i) => (
          <li key={s} aria-current={i === step ? 'step' : undefined} className={`border-t-4 pt-2 ${i <= step ? 'border-plaque font-semibold text-plaque' : 'border-line text-slate'}`}>
            {i < step ? <button type="button" onClick={() => goTo(i)} className="flex min-h-8 items-start underline-offset-4 hover:underline">{formatNumber(i + 1)}. {s}</button> : <span className="flex min-h-8 items-start">{formatNumber(i + 1)}. {s}</span>}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <fieldset data-invalid={!!errors.category}>
          <legend className="mb-4 text-lg font-bold">کالای شما در کدام دسته است؟</legend>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {categories.map((c, i) => (
              <label key={c.id} className="relative grid cursor-pointer justify-items-center gap-2 rounded-photo border-2 border-transparent p-2 pb-3 text-center text-[15px] font-medium hover:border-line has-checked:border-plaque has-checked:bg-plaque-wash has-checked:text-plaque has-focus-visible:outline-3 has-focus-visible:outline-plaque">
                <input type="radio" name="category" className="sr-only" checked={draft.category === c.id} onChange={() => edit({ category: c.id })} />
                <span className="grid aspect-[4/3] w-full place-items-center rounded-control" style={{ backgroundColor: tones[i] }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/items/${c.image}.webp`} alt="" width={256} height={256} className="h-auto w-1/2" />
                </span>
                {c.name}
              </label>
            ))}
          </div>
          {errors.category && <p role="alert" className="mt-3 text-brick">{errors.category}</p>}
        </fieldset>
      )}

      {step === 1 && (
        <div className="grid gap-3">
          <Field label="عنوان" error={errors.title} hint={<>نوع کالا و یک ویژگی مهم. {formatNumber(draft.title.trim().length)} از ۶۰ حرف</>}>
            {(a) => <input {...a} className="field font-normal" value={draft.title} onChange={(e) => edit({ title: e.target.value })} placeholder="مثلاً میز تحریر چوبی با دو کشو" />}
          </Field>

          <fieldset data-invalid={!!errors.condition} className="mb-2">
            <legend className="mb-2 font-semibold">وضعیت کالا</legend>
            <div className="flex flex-wrap gap-2">
              {conditions.map((c) => (
                <label key={c.id} className="choice"><input type="radio" name="condition" className="sr-only" checked={draft.condition === c.id} onChange={() => edit({ condition: c.id })} />{c.name}</label>
              ))}
            </div>
            <p className="mt-1 min-h-6 text-sm text-brick">{errors.condition}</p>
          </fieldset>

          <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            <div>
              <Field label="قیمت (تومان)" error={errors.price} hint={draft.negotiable ? 'خریدار پیشنهاد قیمت می‌دهد.' : priceInWords(Number(draft.price))}>
                {(a) => <PriceInput {...a} disabled={draft.negotiable} value={draft.negotiable ? '' : draft.price} onChange={(price) => edit({ price })} placeholder={draft.negotiable ? 'توافقی' : ''} />}
              </Field>
              <label className="flex min-h-10 cursor-pointer items-center gap-2.5"><input type="checkbox" className="size-5 accent-plaque" checked={draft.negotiable} onChange={(e) => edit({ negotiable: e.target.checked })} /> توافقی</label>
              <label className="flex min-h-10 cursor-pointer items-center gap-2.5"><input type="checkbox" className="size-5 accent-plaque" checked={draft.swap} onChange={(e) => edit({ swap: e.target.checked })} /> معاوضه هم می‌کنم</label>
            </div>
            <Field label="محله" error={errors.hood} hint="نشانی دقیق نمایش داده نمی‌شود.">
              {(a) => (
                <select {...a} className="field h-[50px] font-normal" value={draft.hood} onChange={(e) => edit({ hood: e.target.value as HoodId | '' })}>
                  <option value="">انتخاب کنید</option>
                  {hoods.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
                </select>
              )}
            </Field>
          </div>

          <Field label="توضیحات" error={errors.description} hint={<>ایرادها را هم بنویسید تا خریدار مطمئن‌تر بیاید. {formatNumber(draft.description.trim().length)} از ۱۰۰۰ حرف</>}>
            {(a) => <textarea {...a} rows={5} className="field font-normal" value={draft.description} onChange={(e) => edit({ description: e.target.value })} />}
          </Field>

          <fieldset>
            <legend className="mb-2 font-semibold">جزئیات بیشتر <span className="font-normal text-slate">(اختیاری)</span></legend>
            <div className="grid gap-4 sm:grid-cols-3">
              {fields.map((f) => (
                <label key={f} className="grid gap-1 text-sm">{f}<input className="field" maxLength={40} value={draft.attrs[f] ?? ''} onChange={(e) => edit({ attrs: { ...draft.attrs, [f]: e.target.value } })} /></label>
              ))}
            </div>
          </fieldset>
        </div>
      )}

      {step === 2 && (
        <div>
          <h2 className="text-lg font-bold">عکس‌ها</h2>
          <p className="mb-4 text-slate">تا ۵ عکس. اولی روی کارت آگهی دیده می‌شود. عکس‌ها در پیش‌نویس نمی‌مانند.</p>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {photos.map((src, i) => (
              <li key={src} className="relative aspect-square overflow-hidden rounded-photo bg-wall">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`عکس ${formatNumber(i + 1)}`} className="size-full object-cover" />
                {i === 0 ? <span className="plaque absolute start-2 bottom-2 px-2.5 py-1 text-sm">عکس اصلی</span> : (
                  <button type="button" aria-label={`عکس ${formatNumber(i + 1)} اصلی شود`} onClick={() => setPhotos([src, ...photos.filter((p) => p !== src)])} className="absolute start-2 bottom-2 grid size-10 place-items-center rounded-control bg-white hover:text-plaque"><Star size={19} aria-hidden /></button>
                )}
                <button type="button" aria-label={`حذف عکس ${formatNumber(i + 1)}`} onClick={() => setPhotos(photos.filter((p) => p !== src))} className="absolute end-2 top-2 grid size-10 place-items-center rounded-control bg-white text-brick"><Trash2 size={19} aria-hidden /></button>
              </li>
            ))}
            {photos.length < LIMITS.photos && (
              <li>
                <label
                  onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void addPhotos(e.dataTransfer.files) }}
                  className="relative grid aspect-square cursor-pointer place-content-center justify-items-center gap-2 rounded-photo border-2 border-dashed border-slate/50 text-center hover:border-plaque hover:text-plaque has-focus-visible:outline-3 has-focus-visible:outline-plaque"
                >
                  <ImagePlus size={28} aria-hidden />{busy ? 'در حال آماده‌سازی' : 'افزودن عکس'}
                  <input type="file" accept="image/*" multiple disabled={busy} className="sr-only" onChange={(e) => { void addPhotos(e.target.files); e.target.value = '' }} />
                </label>
              </li>
            )}
          </ul>
        </div>
      )}

      {step === 3 && <Review listing={toListing(draft, photos, 'preview')} />}

      <div className="sticky bottom-0 mt-8 flex gap-3 border-t border-line bg-white py-3 pb-[max(.75rem,env(safe-area-inset-bottom))] md:justify-end">
        {step > 0 && <button type="button" className="btn btn-plain" onClick={() => goTo(step - 1)}>مرحله قبل</button>}
        <button className={`btn max-md:flex-1 md:min-w-44 ${step === 3 ? 'btn-post' : 'btn-main'}`} disabled={busy}>
          {step === 3 ? 'انتشار آگهی' : step === 2 && !photos.length ? 'ادامه بدون عکس' : 'ادامه'}
        </button>
      </div>
    </form>
  )
}

function Review({ listing: l }: { listing: Listing }) {
  return (
    <div>
      <h2 className="text-lg font-bold">خریدار این را می‌بیند</h2>
      <p className="mb-5 text-slate">برای تغییر، روی نام هر مرحله در بالا بزنید.</p>
      <div className="grid gap-8 sm:grid-cols-[240px_1fr]">
        <div className="max-sm:max-w-60"><ListingCard listing={l} preview /></div>
        <div className="grid min-w-0 content-start gap-4">
          <p className="leading-8 break-words whitespace-pre-line">{l.description}</p>
          {l.attrs.length > 0 && (
            <dl>{l.attrs.map((a) => <div key={a.label} className="flex justify-between gap-4 border-b border-line py-2"><dt className="text-slate">{a.label}</dt><dd className="min-w-0 break-words">{a.value}</dd></div>)}</dl>
          )}
          <p className="text-sm text-slate">{formatNumber(l.photos.length)} عکس</p>
        </div>
      </div>
    </div>
  )
}

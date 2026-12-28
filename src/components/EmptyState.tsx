export function EmptyState({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <div className="brickwork grid justify-items-center gap-3 rounded-photo px-6 py-16 text-center">
      <p className="plaque px-6 py-2.5 text-xl">{title}</p>
      <p className="max-w-md bg-wall px-2 text-slate">{text}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  )
}

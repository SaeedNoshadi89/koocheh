const sizes = {
  sm: 'px-2 py-[3px] text-[13px]',
  md: 'px-3.5 py-1.5 text-lg',
  lg: 'px-5 py-2 text-2xl',
}

export function Plaque({ children, size = 'sm' }: { children: React.ReactNode; size?: keyof typeof sizes }) {
  return <span className={`plaque ${sizes[size]}`}>{children}</span>
}

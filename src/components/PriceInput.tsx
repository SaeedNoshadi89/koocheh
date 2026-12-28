'use client'

import { formatNumber } from '@/lib/format'
import { digitsOnly } from '@/lib/text'

/** Shows grouped Persian digits, reports plain Latin digits. */
export function PriceInput({ value, onChange, ...rest }: {
  value: string
  onChange: (digits: string) => void
} & Omit<React.ComponentProps<'input'>, 'value' | 'onChange'>) {
  return (
    <input
      {...rest} type="text" inputMode="numeric" autoComplete="off" className="field"
      value={value ? formatNumber(Number(value)) : ''}
      onChange={(e) => onChange(digitsOnly(e.target.value).slice(0, 13))}
    />
  )
}

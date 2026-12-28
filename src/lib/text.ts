const FA = '۰۱۲۳۴۵۶۷۸۹'
const AR = '٠١٢٣٤٥٦٧٨٩'

export const toLatinDigits = (s: string) =>
  s.replace(/[۰-۹]/g, (d) => String(FA.indexOf(d))).replace(/[٠-٩]/g, (d) => String(AR.indexOf(d)))

export const toPersianDigits = (s: string | number) => String(s).replace(/\d/g, (d) => FA[Number(d)])

/** Folds spelling variants so search is not sensitive to keyboard layout. */
export function normalize(s: string): string {
  return toLatinDigits(s)
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[أإآ]/g, 'ا')
    .replace(/[\u064B-\u0652\u0670]/g, '')
    .replace(/[\u200c\u200f\u200e]/g, ' ')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

export const digitsOnly = (s: string) => toLatinDigits(s).replace(/\D/g, '').replace(/^0+(?=\d)/, '')

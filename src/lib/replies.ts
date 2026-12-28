import { hoodName } from '../data/catalog.ts'
import { formatPrice } from './format.ts'
import { normalize } from './text.ts'
import type { Listing } from './types.ts'

/** Sample seller replies for the demo chat. */
export function sampleReply(text: string, l: Listing): string {
  const t = normalize(text)
  if (/تخفیف|اخر|کمتر/.test(t)) return 'حضوری ببینید و بپسندید، سر قیمت با هم کنار می‌آییم.'
  if (/قیمت|چند/.test(t)) return `قیمت همان است که در آگهی نوشته‌ام: ${formatPrice(l.price)}.`
  if (/کجا|ادرس|محله|بازدید|ببینم/.test(t)) return `محله ${hoodName(l.hood)} هستم. عصرها بعد از ساعت ۵ می‌توانید بیایید ببینید.`
  if (/معاوضه|عوض/.test(t)) return l.swap ? 'بله، معاوضه هم می‌کنم. چه چیزی دارید؟' : 'نه، فقط می‌فروشم.'
  if (/موجود|هست|فروش/.test(t)) return 'سلام، بله هنوز موجود است.'
  return 'سلام، ممنون از پیامتان. اگر سؤال دیگری درباره کالا دارید بپرسید.'
}

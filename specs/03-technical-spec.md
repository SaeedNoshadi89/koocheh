# ۰۳ — اسپک فنی

## ۱. استک
Next.js (App Router) · React · TypeScript strict · Tailwind CSS v4 · lucide-react · فونت محلی از Fontsource · تست جریان با Playwright. کتابخانه مدیریت وضعیت و کیت UI اضافه نمی‌شود؛ حجم وضعیت کوچک است.

## ۲. ساختار
```
src/
  app/            مسیرها (page.tsx هر صفحه، نازک)
  components/     اجزای مشترک و اجزای هر صفحه
  data/           دسته‌ها، محله‌ها، فروشنده‌ها و آگهی‌های نمونه
  lib/            منطق خالص: قالب‌بندی، فیلتر، اعتبارسنجی، store
public/items/     تصاویر کالا
```

## ۳. مدل داده
```ts
type Condition = 'new' | 'like-new' | 'used' | 'needs-repair'

interface Listing {
  id: string
  title: string
  description: string
  category: CategoryId            // ۸ دسته
  hood: HoodId                    // محله
  price: number | null            // تومان؛ null = توافقی
  condition: Condition
  swap: boolean                   // قابل معاوضه
  attrs: { label: string; value: string }[]
  photos: Photo[]                 // تصویر نمونه یا عکس کاربر
  sellerId: string                // 'me' برای کاربر
  createdAt: number               // ms
  sold?: boolean
}
type Photo = { kind: 'item'; src: string; tone: number; flip?: boolean; close?: boolean } | { kind: 'upload'; src: string }
```

## ۴. وضعیت و ذخیره‌سازی
- فیلترها با `useOptimistic` فوراً دیده می‌شوند و URL منبع حقیقت می‌ماند.
- یک store کوچک با `useSyncExternalStore`، ذخیره در `localStorage` با کلید `koocheh:v1`: `saved`، `mine`، `chats`، `draft`.
- رندر سرور همیشه وضعیت خالی را می‌بیند تا hydration ناسازگار نشود؛ صفحات وابسته به وضعیت تا آماده شدن، اسکلت نشان می‌دهند.
- خواندن و نوشتن در `try/catch`. اگر حافظه پر باشد، کاربر توست خطا می‌بیند و انتشار انجام‌شده گزارش نمی‌شود.
- عکس آپلودی در مرورگر به حداکثر ضلع ۹۰۰ پیکسل و JPEG تبدیل می‌شود. عکس‌ها در پیش‌نویس ذخیره نمی‌شوند.

## ۵. قرارداد URL جست‌وجو
| پارامتر | نمونه | معنی |
|---|---|---|
| `q` | `دوچرخه` | عبارت |
| `cat` | `sport` | دسته |
| `hood` | `tajrish,vanak` | محله‌ها |
| `min` / `max` | `5000000` | بازه قیمت |
| `cond` | `new,like-new` | وضعیت |
| `swap` | `1` | قابل معاوضه |
| `sort` | `cheap` / `expensive` | پیش‌فرض: تازه‌ترین |

مقدار نامعتبر نادیده گرفته می‌شود. `parse` و `serialize` تابع خالص‌اند. آگهی توافقی وقتی بازه قیمت فعال است نمایش داده نمی‌شود و در مرتب‌سازی قیمتی آخر می‌آید.

## ۶. قواعد اعتبارسنجی
| فیلد | قاعده |
|---|---|
| عنوان | ۵ تا ۶۰ نویسه |
| توضیحات | ۲۰ تا ۱۰۰۰ نویسه |
| قیمت | عدد ۱٬۰۰۰ تا ۱۰۰٬۰۰۰٬۰۰۰٬۰۰۰ یا «توافقی» |
| محله، وضعیت | الزامی |
| عکس | اختیاری، تا ۵ عدد، فقط تصویر، هر کدام تا ۱۰ مگابایت |

## ۷. نرمال‌سازی متن
ي→ی، ك→ک، حذف اعراب، نیم‌فاصله→فاصله، رقم فارسی/عربی→لاتین، حروف کوچک. جست‌وجو روی عنوان، توضیحات، نام دسته و محله و با همه واژه‌ها (AND).

## ۸. امنیت و حریم خصوصی
هیچ داده‌ای از مرورگر خارج نمی‌شود. متن کاربر همیشه به‌صورت متن رندر می‌شود (بدون `dangerouslySetInnerHTML`).

# کوچه — مارکت‌پلیس محلی

فرانت‌اند یک مارکت‌پلیس خرید و فروش محلی، راست‌به‌چپ و واکنش‌گرا. بدون بک‌اند؛ داده‌ها نمونه‌اند و تغییرات کاربر در مرورگر ذخیره می‌شود.

## اجرا
نیازمند Node.js نسخه ۲۲ یا بالاتر.
```bash
npm install
npm run dev      # http://localhost:3000
```
بیلد تولید: `npm run build` و `npm start`

## روش کار: اسپک‌محور
| مرحله | فایل |
|---|---|
| پرامپت‌ها | [`prompts/`](prompts/README.md) |
| اسپک محصول و معیارهای پذیرش | [`specs/01-product-spec.md`](specs/01-product-spec.md) |
| اسپک UI/UX | [`specs/02-ui-ux-spec.md`](specs/02-ui-ux-spec.md) |
| اسپک فنی | [`specs/03-technical-spec.md`](specs/03-technical-spec.md) |
| نقشه اجرا | [`specs/04-tasks.md`](specs/04-tasks.md) |
| گزارش آزمون | [`specs/05-test-report.md`](specs/05-test-report.md) |

## صفحات
`/` خانه · `/search` جست‌وجو و فیلتر · `/listing/[id]` جزئیات · `/post` ثبت آگهی · `/saved` نشان‌شده‌ها · `/chat` گفت‌وگو · `/my` آگهی‌های من

## آزمون
```bash
npm test                          # منطق خالص
npx playwright install chromium
npm run build && npm run test:e2e # معیارهای پذیرش
```

## منابع
عکس‌ها: مجموعه‌های آزاد، بیشتر از Unsplash؛ عکاس و مجوز هر کدام در [`public/photos/CREDITS.md`](public/photos/CREDITS.md). فونت‌ها: Vazirmatn و Lalezar (مجوز OFL). آیکون‌ها: Lucide (مجوز ISC).

import AxeBuilder from '@axe-core/playwright'
import { expect, test as base, type Page } from '@playwright/test'

/** NF-5: every test also fails on a console error or an uncaught exception. */
const test = base.extend<{ page: Page }>({
  page: async ({ page }, use) => {
    const problems: string[] = []
    page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) problems.push(m.text()) })
    page.on('pageerror', (e) => problems.push(e.message))
    await use(page)
    expect(problems).toEqual([])
  },
})

const cards = (page: Page) => page.getByRole('region', { name: 'نتایج' }).getByRole('article')
const phone = { width: 360, height: 740 }

async function makePhoto(page: Page, color: string) {
  const url = await page.evaluate((c) => {
    const k = document.createElement('canvas')
    k.width = 1600; k.height = 1200
    const x = k.getContext('2d')!
    x.fillStyle = c; x.fillRect(0, 0, 1600, 1200)
    return k.toDataURL('image/png')
  }, color)
  return { name: `${color}.png`, mimeType: 'image/png', buffer: Buffer.from(url.split(',')[1], 'base64') }
}

async function fillDetails(page: Page) {
  await page.getByLabel('عنوان').fill('میز تحریر چوبی با دو کشو')
  await page.getByText('در حد نو', { exact: true }).click()
  await page.getByLabel('قیمت (تومان)').fill('۷۵۰۰۰۰۰')
  await page.getByLabel('محله', { exact: false }).first().selectOption('vanak')
  await page.getByLabel('توضیحات').fill('میز سالم و محکم است و فقط یک خط کوچک روی صفحه دارد.')
}

async function publishDesk(page: Page) {
  await page.goto('/post')
  await page.getByText('خانه و آشپزخانه').click()
  await page.getByRole('button', { name: 'ادامه' }).click()
  await fillDetails(page)
  await page.getByRole('button', { name: 'ادامه' }).click()
  await page.getByRole('button', { name: 'ادامه بدون عکس' }).click()
  await page.getByRole('button', { name: 'انتشار آگهی' }).click()
  await expect(page).toHaveURL(/listing\/my-/)
}

test.describe('US-1 home', () => {
  test('AC-1.1 search is in the first view and opens results', async ({ page }) => {
    await page.setViewportSize(phone)
    await page.goto('/')
    const box = page.getByRole('searchbox')
    await expect(box).toBeInViewport()
    await box.fill('دوچرخه')
    await box.press('Enter')
    await expect(page).toHaveURL(/\/search\?q=/)
    await expect(cards(page).first()).toContainText('دوچرخه')
  })
  test('AC-1.2, 1.3, 1.4 categories, neighbourhoods and latest', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('main a[href^="/search?cat="]')).toHaveCount(8)
    await expect(page.getByRole('article').first()).toContainText('دوچرخه کوهستان')
    await page.getByRole('link', { name: 'وسایل نقلیه' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('وسایل نقلیه')
    await page.goto('/')
    await page.getByRole('navigation', { name: 'محله‌ها' }).getByRole('link', { name: 'گیشا' }).click()
    await expect(page).toHaveURL(/hood=gisha/)
    for (const c of await cards(page).all()) await expect(c).toContainText('گیشا')
  })
})

test.describe('US-2 search', () => {
  test('AC-2.1, 2.3, 2.4 filters live in the URL, survive reload and back', async ({ page }) => {
    await page.goto('/search')
    const panel = page.getByRole('complementary', { name: 'فیلترها' })
    await panel.getByText('دیجیتال').click()
    await expect(page).toHaveURL(/cat=digital/)
    await panel.getByLabel('تا', { exact: true }).fill('۱۰۰۰۰۰۰۰')
    await panel.getByRole('button', { name: 'اعمال قیمت' }).click()
    await expect(page).toHaveURL(/max=10000000/)
    await panel.getByText('در حد نو').click()
    await panel.getByText('نازی‌آباد').click()
    await panel.getByText('یوسف‌آباد').click()
    await expect(page).toHaveURL(/hood=naziabad,yusefabad/)
    await expect(cards(page)).toHaveCount(1)
    await expect(page.getByText('۱ آگهی', { exact: true })).toBeVisible()
    await page.reload()
    await expect(cards(page)).toHaveCount(1)
    await expect(panel.getByRole('radio', { name: 'دیجیتال' })).toBeChecked()
    await page.goBack()
    await expect(page).toHaveURL(/hood=naziabad(&|$)/)
    await page.getByRole('button', { name: 'حذف فیلتر نازی‌آباد' }).click()
    await expect(page).not.toHaveURL(/hood/)
    await page.getByRole('button', { name: 'حذف همه' }).click()
    await expect(page).toHaveURL(/\/search$/)
  })
  test('AC-2.1 swap filter and price error', async ({ page }) => {
    await page.goto('/search')
    await page.getByLabel('فقط قابل معاوضه').check()
    await expect(page).toHaveURL(/swap=1/)
    for (const c of await cards(page).all()) await expect(c).toContainText('قابل معاوضه')
    await page.getByLabel('از', { exact: true }).fill('9000')
    await page.getByLabel('تا', { exact: true }).fill('10')
    await expect(page.getByText('«از» باید کمتر از «تا» باشد.')).toBeVisible()
  })
  test('quick successive filter clicks are all kept', async ({ page }) => {
    await page.goto('/search')
    await expect(cards(page).first()).toBeVisible()
    await page.evaluate(async () => {
      for (const i of [0, 1, 2]) {
        document.querySelectorAll<HTMLInputElement>('aside input[type=checkbox]')[i].click()
        await new Promise((r) => setTimeout(r))
      }
    })
    await expect(page).toHaveURL(/hood=tajrish,yusefabad,vanak/)
  })
  test('AC-2.2 sorting', async ({ page }) => {
    await page.goto('/search')
    await page.getByLabel('مرتب‌سازی').selectOption('cheap')
    await expect(cards(page).first()).toContainText('جوراب')
    await page.getByLabel('مرتب‌سازی').selectOption('expensive')
    await expect(cards(page).first()).toContainText('کلبه چوبی')
  })
  test('AC-2.5 empty result offers a way out', async ({ page }) => {
    await page.goto('/search?q=زرافه')
    await expect(page.getByText('اینجا خبری نیست')).toBeVisible()
    await page.getByRole('button', { name: 'حذف همه فیلترها' }).click()
    await expect(cards(page).first()).toBeVisible()
  })
  test('AC-2.6 Arabic keyboard letters match', async ({ page }) => {
    await page.goto(`/search?q=${encodeURIComponent('كوله پشتي')}`)
    await expect(cards(page).filter({ hasText: 'کوله‌پشتی' })).toHaveCount(1)
  })
  test('AC-2.7 mobile sheet: open, filter, Esc returns focus', async ({ page }) => {
    await page.setViewportSize(phone)
    await page.goto('/search')
    const trigger = page.getByRole('button', { name: /^فیلترها/ })
    await trigger.click()
    const sheet = page.getByRole('dialog', { name: 'فیلترها' })
    await expect(sheet).toBeVisible()
    await sheet.getByText('ورزش و سفر').click()
    await expect(sheet.getByRole('button', { name: /^دیدن/ })).toHaveText('دیدن ۵ آگهی')
    // On a short phone, using a filter far down the list must not push the sheet off its edge.
    await page.setViewportSize({ width: 372, height: 640 })
    await sheet.getByText('کارکرده').click()
    const box = await sheet.locator('.sheet').boundingBox()
    expect(Math.round(box!.y + box!.height)).toBe(640)
    await page.keyboard.press('Escape')
    await expect(sheet).toBeHidden()
    await expect(trigger).toBeFocused()
  })
})

test.describe('US-3 listing', () => {
  test('AC-3.1 gallery by thumbnail and keyboard', async ({ page }) => {
    await page.goto('/listing/apartment-85')
    const gallery = page.getByRole('region', { name: 'عکس‌های آگهی' })
    await gallery.getByRole('button', { name: 'نمایش عکس ۲' }).click()
    await expect(gallery.getByText('۲ از ۳')).toBeVisible()
    await gallery.focus()
    await page.keyboard.press('ArrowLeft')
    await expect(gallery.getByText('۳ از ۳')).toBeVisible()
    await page.keyboard.press('ArrowRight')
    await expect(gallery.getByText('۲ از ۳')).toBeVisible()
  })
  test('AC-3.2, 3.3, 3.5, 3.6 information, phone reveal, tips, similar', async ({ page }) => {
    await page.goto('/listing/nightstand-blue')
    const main = page.getByRole('main')
    for (const t of ['۹٬۶۰۰٬۰۰۰ تومان', 'در حد نو', 'امیر حسینی', 'فلز رنگ‌شده', 'قبل از قرار گذاشتن', 'این یک طرح تقریبی است']) {
      await expect(main.getByText(t).first()).toBeVisible()
    }
    expect(await page.content()).not.toContain('۰۹۱۲ ۰۰۰')
    await page.getByRole('button', { name: 'نمایش شماره' }).first().click()
    await expect(page.locator('a[href^="tel:"]:visible')).toHaveText(/۰۹۱۲ ۰۰۰ ۰۰۴۴/)
    await expect(main.getByRole('article')).toHaveCount(4)
  })
  test('AC-3.4 save and copy link give feedback', async ({ page }) => {
    await page.goto('/listing/nightstand-blue')
    await page.getByRole('button', { name: 'نشان کردن پاتختی' }).click()
    await expect(page.getByText('نشان شد', { exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'کپی لینک آگهی' }).click()
    await expect(page.getByText('لینک آگهی کپی شد')).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('/listing/nightstand-blue')
  })
  test('AC-3.7 unknown listing', async ({ page }) => {
    await page.goto('/listing/nope')
    await expect(page.getByRole('heading', { name: 'آگهی پیدا نشد' })).toBeAttached()
    await expect(page.getByRole('link', { name: 'دیدن همه آگهی‌ها' })).toBeVisible()
  })
})

test.describe('US-4 post', () => {
  test('AC-4.1, 4.2 steps validate and focus the first error', async ({ page }) => {
    await page.goto('/post')
    await expect(page.getByRole('list', { name: 'مراحل' }).getByRole('listitem')).toHaveCount(4)
    await page.getByRole('button', { name: 'ادامه' }).click()
    await expect(page.getByText('یک دسته انتخاب کنید.')).toBeVisible()
    await page.getByText('خانه و آشپزخانه').click()
    await page.getByRole('button', { name: 'ادامه' }).click()
    await page.getByRole('button', { name: 'ادامه' }).click()
    await expect(page.getByText('عنوان باید دست‌کم ۵ حرف باشد.')).toBeVisible()
    await expect(page.getByText('محله را انتخاب کنید.')).toBeVisible()
    await expect(page.getByLabel('عنوان')).toBeFocused()
    // Key by key: correcting one field must not move focus to the next invalid one.
    await page.getByLabel('قیمت (تومان)').pressSequentially('12500000')
    await expect(page.getByLabel('قیمت (تومان)')).toBeFocused()
    await expect(page.getByText('۱۲ میلیون و ۵۰۰ هزار تومان')).toBeVisible()
  })
  test('AC-4.3, 4.5, 4.6 photos, review, publish, found in search and mine', async ({ page }) => {
    await page.goto('/post')
    await page.getByText('خانه و آشپزخانه').click()
    await page.getByRole('button', { name: 'ادامه' }).click()
    await fillDetails(page)
    await page.getByRole('button', { name: 'ادامه' }).click()
    const input = page.locator('input[type=file]')
    await input.setInputFiles([await makePhoto(page, 'red'), await makePhoto(page, 'blue')])
    await expect(page.getByRole('img', { name: /^عکس/ })).toHaveCount(2)
    const second = await page.getByRole('img', { name: 'عکس ۲' }).getAttribute('src')
    await page.getByRole('button', { name: 'عکس ۲ اصلی شود' }).click()
    await expect(page.getByRole('img', { name: 'عکس ۱' })).toHaveAttribute('src', second!)
    await page.getByRole('button', { name: 'حذف عکس ۲' }).click()
    await expect(page.getByRole('img', { name: /^عکس/ })).toHaveCount(1)
    await input.setInputFiles({ name: 'a.txt', mimeType: 'text/plain', buffer: Buffer.from('x') })
    await expect(page.getByText(/بعضی فایل‌ها اضافه نشدند/)).toBeVisible()
    await page.getByRole('button', { name: 'ادامه' }).click()
    await expect(page.getByRole('article')).toContainText('۷٬۵۰۰٬۰۰۰ تومان')
    await page.getByRole('button', { name: 'انتشار آگهی' }).click()
    await expect(page.getByText('آگهی منتشر شد')).toBeVisible()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('میز تحریر چوبی با دو کشو')
    await page.reload()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('میز تحریر چوبی با دو کشو')
    await page.goto('/search?q=میز تحریر')
    await expect(cards(page)).toHaveCount(1)
    await page.goto('/my')
    await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(1)
  })
  test('AC-4.4 draft survives reload', async ({ page }) => {
    await page.goto('/post')
    await page.getByText('خانه و آشپزخانه').click()
    await page.getByRole('button', { name: 'ادامه' }).click()
    await fillDetails(page)
    await page.reload()
    await expect(page.getByLabel('عنوان')).toHaveValue('میز تحریر چوبی با دو کشو')
    await expect(page.getByLabel('قیمت (تومان)')).toHaveValue('۷٬۵۰۰٬۰۰۰')
    await expect(page.getByRole('radio', { name: 'در حد نو' })).toBeChecked()
  })
  test('full storage is reported and nothing is published', async ({ page }) => {
    await page.goto('/post')
    await page.getByText('خانه و آشپزخانه').click()
    await page.getByRole('button', { name: 'ادامه' }).click()
    await fillDetails(page)
    await page.getByRole('button', { name: 'ادامه' }).click()
    await page.getByRole('button', { name: 'ادامه بدون عکس' }).click()
    await page.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError') } })
    await page.getByRole('button', { name: 'انتشار آگهی' }).click()
    await expect(page.getByText(/حافظه مرورگر پر یا بسته است/)).toBeVisible()
    await expect(page).toHaveURL(/\/post$/)
  })
})

test('US-5 saved listings persist, empty state leads to search', async ({ page }) => {
  await page.goto('/saved')
  await expect(page.getByRole('link', { name: 'گشتن در آگهی‌ها' })).toBeVisible()
  await page.goto('/search')
  await page.getByRole('button', { name: 'نشان کردن کاناپه' }).click()
  await page.goto('/saved')
  await page.reload()
  await expect(page.getByRole('article')).toHaveCount(1)
  await page.getByRole('button', { name: 'نشان کردن کاناپه' }).click()
  await expect(page.getByText('هنوز چیزی نشان نکرده‌اید')).toBeVisible()
})

test('US-6 chat opens once per listing, replies, and says it is a demo', async ({ page }) => {
  await page.goto('/listing/bicycle-city')
  await page.getByRole('button', { name: 'گفت‌وگو' }).first().click()
  await expect(page).toHaveURL(/chat\/bicycle-city/)
  await expect(page.getByText(/پاسخ‌ها نمونه‌اند/)).toBeVisible()
  await page.getByRole('button', { name: 'سلام، هنوز موجود است؟' }).click()
  const log = page.getByRole('log')
  await expect(log).toContainText('سلام، هنوز موجود است؟')
  await expect(page.getByLabel('در حال نوشتن')).toBeVisible()
  await expect(log).toContainText('بله هنوز موجود است')
  await page.goto('/listing/bicycle-city')
  await page.getByRole('button', { name: 'گفت‌وگو' }).first().click()
  await expect(page).toHaveURL(/chat\/bicycle-city/)
  await page.getByRole('link', { name: 'همه گفت‌وگوها' }).click()
  await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(1)
})

test('US-7 mark sold, reactivate, delete with confirmation', async ({ page }) => {
  await publishDesk(page)
  await page.goto('/my')
  await page.getByRole('button', { name: 'فروخته شد' }).click()
  await page.goto('/search?q=میز تحریر')
  await expect(cards(page)).toHaveCount(0)
  await page.goto('/my')
  await page.getByRole('button', { name: 'فعال کردن دوباره' }).click()
  await page.getByRole('button', { name: 'حذف', exact: true }).click()
  await page.getByRole('button', { name: 'نگه داشتن' }).click()
  await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(1)
  await page.getByRole('button', { name: 'حذف', exact: true }).click()
  await page.getByRole('button', { name: 'حذف آگهی' }).click()
  await expect(page.getByText('هنوز آگهی ندارید')).toBeVisible()
})

const routes = ['/', '/search', '/search?q=زرافه', '/listing/nightstand-blue', '/post', '/saved', '/chat', '/chat/nightstand-blue', '/my', '/nowhere']

test('NF-3 no horizontal scroll from 360 to 1440', async ({ page }) => {
  for (const width of [360, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 })
    for (const r of routes) {
      await page.goto(r)
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(extra, `${r} at ${width}`).toBeLessThanOrEqual(0)
    }
  }
})

test('NF-2 no accessibility violations (axe, WCAG A and AA)', async ({ page }) => {
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    for (const r of routes) {
      await page.goto(r)
      await expect(page.locator('main [role=status][aria-label]')).toHaveCount(0)
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
      expect(violations.map((v) => `${r} ${width} ${v.id}: ${v.nodes[0].html}`)).toEqual([])
    }
  }
})

test('NF-1, NF-6 Persian RTL page, local requests only', async ({ page }) => {
  const outside: string[] = []
  page.on('request', (q) => { if (!/^(http:\/\/localhost|data:|blob:)/.test(q.url())) outside.push(q.url()) })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  expect(await page.evaluate(() => document.fonts.ready.then(() => [document.fonts.check('16px "Vazirmatn Variable"', 'س'), document.fonts.check('16px Lalezar', 'س')]))).toEqual([true, true])
  expect(await page.getByRole('main').innerText()).not.toMatch(/[0-9]/)
  expect(outside).toEqual([])
})

test('NF-4 reduced motion turns animation off', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/search')
  await page.getByRole('button', { name: 'نشان کردن کاناپه' }).click()
  await expect(page.locator('.toast')).toHaveCSS('animation-name', 'none')
})

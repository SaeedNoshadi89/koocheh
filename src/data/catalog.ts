import type { Category, CategoryId, Condition, Hood, HoodId, Seller } from '../lib/types.ts'

export const categories: Category[] = [
  { id: 'digital', name: 'دیجیتال', image: 'laptop', fields: ['برند', 'مدل', 'گارانتی'] },
  { id: 'home', name: 'خانه و آشپزخانه', image: 'couch', fields: ['جنس', 'ابعاد', 'رنگ'] },
  { id: 'vehicle', name: 'وسایل نقلیه', image: 'car', fields: ['سال ساخت', 'کارکرد', 'رنگ'] },
  { id: 'estate', name: 'املاک', image: 'house', fields: ['متراژ', 'سال ساخت', 'طبقه'] },
  { id: 'fashion', name: 'پوشاک و زینتی', image: 'handbag', fields: ['سایز', 'جنس', 'رنگ'] },
  { id: 'sport', name: 'ورزش و سفر', image: 'bicycle', fields: ['برند', 'سایز', 'رنگ'] },
  { id: 'culture', name: 'کتاب، ساز و هنر', image: 'guitar', fields: ['سازنده یا ناشر', 'سال', 'تعداد'] },
  { id: 'kids', name: 'کودک و سرگرمی', image: 'teddy', fields: ['گروه سنی', 'برند', 'تعداد'] },
]

export const hoods: Hood[] = [
  { id: 'tajrish', name: 'تجریش' },
  { id: 'yusefabad', name: 'یوسف‌آباد' },
  { id: 'vanak', name: 'ونک' },
  { id: 'saadatabad', name: 'سعادت‌آباد' },
  { id: 'narmak', name: 'نارمک' },
  { id: 'enghelab', name: 'انقلاب' },
  { id: 'tehranpars', name: 'تهرانپارس' },
  { id: 'gisha', name: 'گیشا' },
  { id: 'sadeghieh', name: 'صادقیه' },
  { id: 'piroozi', name: 'پیروزی' },
  { id: 'shahrak', name: 'شهرک غرب' },
  { id: 'naziabad', name: 'نازی‌آباد' },
]

export const conditions: { id: Condition; name: string }[] = [
  { id: 'new', name: 'نو' },
  { id: 'like-new', name: 'در حد نو' },
  { id: 'used', name: 'کارکرده' },
  { id: 'needs-repair', name: 'نیازمند تعمیر' },
]

// Demo people and numbers; none of these belong to a real person.
export const sellers: Seller[] = [
  { id: 's1', name: 'مینا کریمی', since: '۱۴۰۲', phone: '09120000011' },
  { id: 's2', name: 'رضا رحیمی', since: '۱۴۰۰', phone: '09120000022' },
  { id: 's3', name: 'سارا محمدی', since: '۱۴۰۳', phone: '09120000033' },
  { id: 's4', name: 'امیر حسینی', since: '۱۴۰۱', phone: '09120000044' },
  { id: 's5', name: 'نگار صادقی', since: '۱۴۰۴', phone: '09120000055' },
  { id: 's6', name: 'بهرام نوری', since: '۱۳۹۹', phone: '09120000066' },
  { id: 's7', name: 'الهام رستمی', since: '۱۴۰۲', phone: '09120000077' },
  { id: 's8', name: 'کاوه جلالی', since: '۱۴۰۳', phone: '09120000088' },
]

/** Backdrops for the sample product images. */
export const tones = [
  '#CFE0F7', '#FBE3B4', '#CDE8DC', '#F6D3CB', '#DCD6F2', '#D5E6EA', '#F1DCE6', '#E2E6D0',
]

export const categoryName = (id: CategoryId) => categories.find((c) => c.id === id)!.name
export const hoodName = (id: HoodId) => hoods.find((h) => h.id === id)!.name
export const conditionName = (id: Condition) => conditions.find((c) => c.id === id)!.name

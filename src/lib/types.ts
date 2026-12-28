export type CategoryId =
  | 'digital' | 'home' | 'vehicle' | 'estate' | 'fashion' | 'sport' | 'culture' | 'kids'

export type HoodId =
  | 'tajrish' | 'vanak' | 'yusefabad' | 'saadatabad' | 'tehranpars' | 'narmak'
  | 'enghelab' | 'sadeghieh' | 'shahrak' | 'piroozi' | 'naziabad' | 'gisha'

export type Condition = 'new' | 'like-new' | 'used' | 'needs-repair'

export type Photo =
  | { kind: 'item'; src: string; tone: number; flip?: boolean; close?: boolean }
  | { kind: 'upload'; src: string }

export interface Category {
  id: CategoryId
  name: string
  image: string
  /** Optional spec fields offered when posting in this category. */
  fields: string[]
}

export interface Hood { id: HoodId; name: string }

export interface Seller {
  id: string
  name: string
  since: string
  phone: string
}

export interface Listing {
  id: string
  title: string
  description: string
  category: CategoryId
  hood: HoodId
  /** Toman. null means negotiable. */
  price: number | null
  condition: Condition
  swap: boolean
  attrs: { label: string; value: string }[]
  photos: Photo[]
  sellerId: string
  createdAt: number
  sold?: boolean
}

export interface Draft {
  step: number
  category: CategoryId | ''
  title: string
  description: string
  hood: HoodId | ''
  /** Latin digits only. */
  price: string
  negotiable: boolean
  condition: Condition | ''
  swap: boolean
  attrs: Record<string, string>
}

export interface Message { id: string; from: 'me' | 'them'; text: string; at: number }
export interface Chat { listingId: string; messages: Message[] }

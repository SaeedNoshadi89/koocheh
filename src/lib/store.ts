'use client'

import { useSyncExternalStore } from 'react'
import { seedListings } from '../data/listings.ts'
import type { Chat, Draft, Listing, Message } from './types.ts'

const KEY = 'koocheh:v1'

interface State {
  saved: string[]
  mine: Listing[]
  chats: Chat[]
  draft: Draft | null
}

const empty: State = { saved: [], mine: [], chats: [], draft: null }
let state: State | null = null
const listeners = new Set<() => void>()

function read(): State {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...empty, ...(JSON.parse(raw) as Partial<State>) } : empty
  } catch {
    return empty
  }
}

const current = () => (state ??= read())
const notify = () => listeners.forEach((l) => l())

/** Applies a change only if it can be stored; returns whether it was. */
function commit(patch: Partial<State>): boolean {
  const next = { ...current(), ...patch }
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    return false
  }
  state = next
  notify()
  return true
}

function onStorage(e: StorageEvent) {
  if (e.key !== KEY) return
  state = read()
  notify()
}

function subscribe(l: () => void) {
  if (listeners.size === 0) window.addEventListener('storage', onStorage)
  listeners.add(l)
  return () => {
    listeners.delete(l)
    if (listeners.size === 0) window.removeEventListener('storage', onStorage)
  }
}

export const useStore = () => useSyncExternalStore(subscribe, current, () => empty)

/** False during server render and hydration, true once browser data is readable. */
export const useReady = () => useSyncExternalStore(subscribe, () => true, () => false)

export function useListings(): Listing[] {
  const { mine } = useStore()
  return mine.length ? [...mine, ...seedListings] : seedListings
}

export function toggleSaved(id: string): boolean {
  const { saved } = current()
  return commit({ saved: saved.includes(id) ? saved.filter((s) => s !== id) : [id, ...saved] })
}

export const saveDraft = (draft: Draft | null) => commit({ draft })
export const getDraft = () => current().draft
export const publish = (l: Listing) => commit({ mine: [l, ...current().mine], draft: null })
export const setSold = (id: string, sold: boolean) =>
  commit({ mine: current().mine.map((l) => (l.id === id ? { ...l, sold } : l)) })
export const removeListing = (id: string) =>
  commit({
    mine: current().mine.filter((l) => l.id !== id),
    saved: current().saved.filter((s) => s !== id),
  })

export function openChat(listingId: string): boolean {
  const { chats } = current()
  return chats.some((c) => c.listingId === listingId) || commit({ chats: [{ listingId, messages: [] }, ...chats] })
}

export function addMessage(listingId: string, from: Message['from'], text: string): boolean {
  const { chats } = current()
  const chat = chats.find((c) => c.listingId === listingId) ?? { listingId, messages: [] }
  const message: Message = { id: crypto.randomUUID(), from, text, at: Date.now() }
  return commit({
    chats: [
      { ...chat, messages: [...chat.messages, message] },
      ...chats.filter((c) => c.listingId !== listingId),
    ],
  })
}

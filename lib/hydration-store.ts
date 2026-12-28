'use client'

import { useSyncExternalStore } from 'react'

export const GLASS_ML = 250
export const DEFAULT_GOAL = 7

export type Entry = {
  id: string
  date: string
  glasses: number
  time: string
}

export type HydrationState = {
  goal: number
  entries: Entry[]
}

const STORAGE_KEY = 'tide:hydration:v1'
const SERVER_STATE: HydrationState = { goal: DEFAULT_GOAL, entries: [] }

let cache: HydrationState | null = null
const listeners = new Set<() => void>()

function load(): HydrationState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { goal: DEFAULT_GOAL, entries: [] }
    const parsed = JSON.parse(raw) as Partial<HydrationState>
    const goal =
      typeof parsed.goal === 'number' && parsed.goal >= 1 && parsed.goal <= 30
        ? Math.round(parsed.goal)
        : DEFAULT_GOAL
    const entries = Array.isArray(parsed.entries)
      ? parsed.entries.filter(
          (e): e is Entry =>
            !!e &&
            typeof e.id === 'string' &&
            typeof e.date === 'string' &&
            typeof e.glasses === 'number' &&
            typeof e.time === 'string',
        )
      : []
    return { goal, entries }
  } catch {
    return { goal: DEFAULT_GOAL, entries: [] }
  }
}

function getSnapshot(): HydrationState {
  if (!cache) cache = load()
  return cache
}

function setState(next: HydrationState) {
  cache = next
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Storage may be full or disabled; keep the in-memory state.
  }
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cache = load()
      listener()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

const noopSubscribe = () => () => {}

export function useHydration() {
  const state = useSyncExternalStore(subscribe, getSnapshot, () => SERVER_STATE)
  const ready = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  )
  return { state, ready }
}

export function toDateKey(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function addGlasses(glasses: number, date = new Date()) {
  const s = getSnapshot()
  const entry: Entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    date: toDateKey(date),
    glasses,
    time: date.toISOString(),
  }
  setState({ ...s, entries: [...s.entries, entry] })
}

export function removeEntry(id: string) {
  const s = getSnapshot()
  setState({ ...s, entries: s.entries.filter((e) => e.id !== id) })
}

export function setGoal(goal: number) {
  const s = getSnapshot()
  setState({ ...s, goal: Math.min(30, Math.max(1, Math.round(goal))) })
}

export function totalsByDate(entries: Entry[]) {
  const map = new Map<string, number>()
  for (const e of entries) map.set(e.date, (map.get(e.date) ?? 0) + e.glasses)
  return map
}

export function startOfWeek(d: Date) {
  const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  const day = (copy.getDay() + 6) % 7
  copy.setDate(copy.getDate() - day)
  return copy
}

export function addDays(d: Date, n: number) {
  const copy = new Date(d)
  copy.setDate(copy.getDate() + n)
  return copy
}

export function currentStreak(totals: Map<string, number>, goal: number, today = new Date()) {
  let streak = 0
  let cursor = new Date(today)
  if ((totals.get(toDateKey(cursor)) ?? 0) < goal) cursor = addDays(cursor, -1)
  while ((totals.get(toDateKey(cursor)) ?? 0) >= goal) {
    streak++
    cursor = addDays(cursor, -1)
  }
  return streak
}

export function formatGlasses(n: number) {
  return Number.isInteger(n) ? String(n) : n.toFixed(1)
}

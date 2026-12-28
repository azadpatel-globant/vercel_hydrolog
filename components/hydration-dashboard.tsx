'use client'

import { useMemo } from 'react'
import { Droplets, Flame, Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { TodayLog, TodayPanel } from '@/components/today-panel'
import { HistoryPanel } from '@/components/history-panel'
import {
  currentStreak,
  setGoal,
  toDateKey,
  totalsByDate,
  useHydration,
} from '@/lib/hydration-store'

export function HydrationDashboard() {
  const { state, ready } = useHydration()
  const todayKey = toDateKey(new Date())
  const totals = useMemo(() => totalsByDate(state.entries), [state.entries])
  const todayEntries = useMemo(() => state.entries.filter((e) => e.date === todayKey), [state.entries, todayKey])
  const todayTotal = totals.get(todayKey) ?? 0
  const streak = currentStreak(totals, state.goal)

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 md:px-8 md:py-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-2xl bg-primary">
            <Droplets className="size-5 text-primary-foreground" aria-hidden="true" />
          </span>
          <div className="flex flex-col">
            <h1 className="font-heading text-2xl font-bold leading-tight text-foreground">Tide</h1>
            <p className="text-sm text-muted-foreground">
              {new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2">
            <Flame className="size-4 text-primary" aria-hidden="true" />
            <span className="text-sm font-medium text-foreground">
              {ready ? streak : 0} day streak
            </span>
          </div>
          <div
            className="flex items-center gap-1 rounded-full border border-border bg-card p-1"
            role="group"
            aria-label="Daily goal"
          >
            <Button
              variant="ghost"
              size="icon"
              className="size-8 rounded-full"
              aria-label="Decrease daily goal"
              onClick={() => setGoal(state.goal - 1)}
              disabled={state.goal <= 1}
            >
              <Minus className="size-4" aria-hidden="true" />
            </Button>
            <span className="min-w-20 text-center text-sm font-medium text-foreground" aria-live="polite">
              Goal: {state.goal}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="size-8 rounded-full"
              aria-label="Increase daily goal"
              onClick={() => setGoal(state.goal + 1)}
              disabled={state.goal >= 30}
            >
              <Plus className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </header>

      <main className={`flex flex-col gap-6 transition-opacity duration-300 ${ready ? 'opacity-100' : 'opacity-0'}`}>
        <TodayPanel total={todayTotal} goal={state.goal} entries={todayEntries} />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <HistoryPanel totals={totals} goal={state.goal} />
          </div>
          <TodayLog entries={todayEntries} />
        </div>
        <p className="text-center text-xs leading-relaxed text-muted-foreground">
          One glass = 250 ml. Your history is saved in this browser.
        </p>
      </main>
    </div>
  )
}

'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { addDays, formatGlasses, startOfWeek, toDateKey } from '@/lib/hydration-store'

type Props = {
  totals: Map<string, number>
  goal: number
}

type View = 'week' | 'month'

export function HistoryPanel({ totals, goal }: Props) {
  const [view, setView] = useState<View>('week')
  const [offset, setOffset] = useState(0)

  const switchView = (v: View) => {
    setView(v)
    setOffset(0)
  }

  return (
    <section aria-labelledby="history-heading" className="flex flex-col gap-6 rounded-3xl border border-border bg-card p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 id="history-heading" className="font-heading text-2xl font-semibold text-foreground">
          How you did
        </h2>
        <div role="tablist" aria-label="History range" className="flex rounded-full bg-muted p-1">
          {(['week', 'month'] as const).map((v) => (
            <button
              key={v}
              role="tab"
              aria-selected={view === v}
              onClick={() => switchView(v)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium capitalize transition-colors ${
                view === v ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {view === 'week' ? (
        <WeekView totals={totals} goal={goal} offset={offset} setOffset={setOffset} />
      ) : (
        <MonthView totals={totals} goal={goal} offset={offset} setOffset={setOffset} />
      )}
    </section>
  )
}

type ViewProps = Props & { offset: number; setOffset: (fn: (o: number) => number) => void }

function RangeNav({
  label,
  offset,
  setOffset,
}: {
  label: string
  offset: number
  setOffset: ViewProps['setOffset']
}) {
  return (
    <div className="flex items-center justify-between">
      <Button variant="ghost" size="icon" aria-label="Previous" onClick={() => setOffset((o) => o - 1)}>
        <ChevronLeft className="size-4" aria-hidden="true" />
      </Button>
      <p className="text-sm font-medium text-foreground" aria-live="polite">
        {label}
      </p>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Next"
        disabled={offset >= 0}
        onClick={() => setOffset((o) => Math.min(0, o + 1))}
      >
        <ChevronRight className="size-4" aria-hidden="true" />
      </Button>
    </div>
  )
}

function Summary({ items }: { items: { label: string; value: string }[] }) {
  return (
    <dl className="grid grid-cols-3 gap-3">
      {items.map((it) => (
        <div key={it.label} className="flex flex-col gap-1 rounded-2xl bg-muted p-4">
          <dt className="text-xs text-muted-foreground">{it.label}</dt>
          <dd className="font-heading text-2xl font-bold text-foreground">{it.value}</dd>
        </div>
      ))}
    </dl>
  )
}

function summarize(days: Date[], totals: Map<string, number>, goal: number) {
  const todayKey = toDateKey(new Date())
  const counted = days.filter((d) => toDateKey(d) <= todayKey)
  const values = counted.map((d) => totals.get(toDateKey(d)) ?? 0)
  const sum = values.reduce((a, b) => a + b, 0)
  const met = values.filter((v) => v >= goal).length
  return {
    sum,
    met,
    elapsed: counted.length,
    avg: counted.length ? sum / counted.length : 0,
  }
}

function WeekView({ totals, goal, offset, setOffset }: ViewProps) {
  const start = addDays(startOfWeek(new Date()), offset * 7)
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i))
  const todayKey = toDateKey(new Date())
  const max = Math.max(goal, ...days.map((d) => totals.get(toDateKey(d)) ?? 0))
  const s = summarize(days, totals, goal)
  const label =
    offset === 0
      ? 'This week'
      : `${start.toLocaleDateString([], { month: 'short', day: 'numeric' })} – ${days[6].toLocaleDateString([], { month: 'short', day: 'numeric' })}`

  return (
    <div className="flex flex-col gap-6">
      <RangeNav label={label} offset={offset} setOffset={setOffset} />
      <div className="flex flex-col gap-2">
        <div className="relative flex h-44 items-end gap-2 md:gap-4" role="list" aria-label="Glasses per day">
          <div
            className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-dashed border-foreground/40"
            style={{ bottom: `${(goal / max) * 100}%` }}
            aria-hidden="true"
          >
            <span className="absolute -top-5 right-0 rounded bg-card px-1 text-xs font-medium text-muted-foreground">
              Goal {goal}
            </span>
          </div>
          {days.map((d) => {
            const key = toDateKey(d)
            const v = totals.get(key) ?? 0
            return (
              <div key={key} role="listitem" className="flex h-full flex-1 items-end overflow-hidden rounded-xl bg-muted">
                <div
                  className={`w-full rounded-xl transition-all duration-700 ${v >= goal ? 'bg-primary' : 'bg-accent'}`}
                  style={{ height: `${(v / max) * 100}%` }}
                />
                <span className="sr-only">
                  {d.toLocaleDateString()}: {formatGlasses(v)} glasses{v >= goal ? ', goal met' : ''}
                </span>
              </div>
            )
          })}
        </div>
        <div className="flex gap-2 md:gap-4" aria-hidden="true">
          {days.map((d) => {
            const key = toDateKey(d)
            const v = totals.get(key) ?? 0
            const isToday = key === todayKey
            return (
              <div key={key} className="flex flex-1 flex-col items-center">
                <span className="text-xs font-semibold text-foreground">{key > todayKey ? '–' : formatGlasses(v)}</span>
                <span className={`text-xs ${isToday ? 'font-bold text-primary' : 'text-muted-foreground'}`}>
                  {d.toLocaleDateString([], { weekday: 'short' })}
                </span>
              </div>
            )
          })}
        </div>
      </div>
      <Summary
        items={[
          { label: 'Goal met', value: `${s.met}/${s.elapsed}` },
          { label: 'Daily avg', value: formatGlasses(Math.round(s.avg * 10) / 10) },
          { label: 'Total glasses', value: formatGlasses(s.sum) },
        ]}
      />
    </div>
  )
}

function MonthView({ totals, goal, offset, setOffset }: ViewProps) {
  const now = new Date()
  const first = new Date(now.getFullYear(), now.getMonth() + offset, 1)
  const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const days = Array.from({ length: daysInMonth }, (_, i) => new Date(first.getFullYear(), first.getMonth(), i + 1))
  const leading = (first.getDay() + 6) % 7
  const todayKey = toDateKey(now)
  const s = summarize(days, totals, goal)
  const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

  return (
    <div className="flex flex-col gap-6">
      <RangeNav
        label={first.toLocaleDateString([], { month: 'long', year: 'numeric' })}
        offset={offset}
        setOffset={setOffset}
      />
      <div className="grid grid-cols-7 gap-1.5 md:gap-2">
        {weekdays.map((w) => (
          <span key={w} className="text-center text-xs text-muted-foreground">
            {w}
          </span>
        ))}
        {Array.from({ length: leading }).map((_, i) => (
          <span key={`pad-${i}`} aria-hidden="true" />
        ))}
        {days.map((d) => {
          const key = toDateKey(d)
          const v = totals.get(key) ?? 0
          const future = key > todayKey
          const ratio = Math.min(1, v / goal)
          const met = v >= goal
          return (
            <div
              key={key}
              className={`relative flex aspect-square flex-col items-center justify-center overflow-hidden rounded-lg border ${
                key === todayKey ? 'border-foreground' : 'border-transparent'
              } ${future ? 'bg-background' : 'bg-muted'}`}
              title={`${d.toLocaleDateString()}: ${formatGlasses(v)} / ${goal} glasses`}
            >
              {!future && (
                <span
                  className={`absolute inset-x-0 bottom-0 transition-all duration-700 ${met ? 'bg-primary' : 'bg-accent'}`}
                  style={{ height: `${ratio * 100}%` }}
                  aria-hidden="true"
                />
              )}
              <span
                className={`relative text-xs font-medium ${
                  met ? 'text-primary-foreground' : future ? 'text-muted-foreground' : 'text-foreground'
                }`}
              >
                {d.getDate()}
              </span>
              <span className="sr-only">
                {future ? 'upcoming' : `${formatGlasses(v)} glasses${met ? ', goal met' : ''}`}
              </span>
            </div>
          )
        })}
      </div>
      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded-sm bg-primary" aria-hidden="true" /> Goal met
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded-sm bg-accent" aria-hidden="true" /> Partial
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded-sm bg-muted" aria-hidden="true" /> None
        </span>
      </div>
      <Summary
        items={[
          { label: 'Goal met', value: `${s.met}/${s.elapsed}` },
          { label: 'Daily avg', value: formatGlasses(Math.round(s.avg * 10) / 10) },
          { label: 'Total glasses', value: formatGlasses(s.sum) },
        ]}
      />
    </div>
  )
}

'use client'

import { GlassWater, Minus, Plus, Undo2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { WaterGlass } from '@/components/water-glass'
import {
  GLASS_ML,
  addGlasses,
  formatGlasses,
  removeEntry,
  type Entry,
} from '@/lib/hydration-store'

type Props = {
  total: number
  goal: number
  entries: Entry[]
}

function statusMessage(total: number, goal: number) {
  if (total === 0) return 'Start with a glass — your body will thank you.'
  if (total >= goal) return 'Goal reached. Nicely done today.'
  const left = goal - total
  if (left <= 2) return `Almost there — just ${formatGlasses(left)} more.`
  return `${formatGlasses(left)} glasses to go.`
}

export function TodayPanel({ total, goal, entries }: Props) {
  const progress = total / goal
  const last = entries[entries.length - 1]

  return (
    <section
      aria-labelledby="today-heading"
      className="flex flex-col gap-8 rounded-3xl border border-border bg-card p-6 md:flex-row md:items-center md:p-10"
    >
      <div className="flex justify-center md:w-1/2">
        <WaterGlass progress={progress} />
      </div>

      <div className="flex flex-col gap-6 md:w-1/2">
        <div className="flex flex-col gap-2">
          <h2 id="today-heading" className="text-sm font-medium uppercase tracking-widest text-muted-foreground">
            Today
          </h2>
          <p className="font-heading text-6xl font-bold leading-none text-foreground md:text-7xl" aria-live="polite">
            {formatGlasses(total)}
            <span className="text-3xl font-semibold text-muted-foreground md:text-4xl"> / {goal}</span>
          </p>
          <p className="text-pretty leading-relaxed text-foreground">{statusMessage(total, goal)}</p>
          <p className="text-sm text-muted-foreground">
            {Math.round(total * GLASS_ML).toLocaleString()} ml of {(goal * GLASS_ML).toLocaleString()} ml
          </p>
        </div>

        <ol className="flex flex-wrap gap-2" aria-label="Glasses toward goal">
          {Array.from({ length: Math.max(goal, Math.ceil(total)) }).map((_, i) => {
            const filled = Math.min(1, Math.max(0, total - i))
            return (
              <li
                key={i}
                className={`relative flex size-9 items-center justify-center overflow-hidden rounded-lg border ${
                  i >= goal ? 'border-accent' : 'border-border'
                } bg-muted`}
              >
                <span
                  className="absolute inset-x-0 bottom-0 bg-primary transition-all duration-500"
                  style={{ height: `${filled * 100}%` }}
                />
                <GlassWater
                  className={`relative size-4 ${filled >= 0.5 ? 'text-primary-foreground' : 'text-muted-foreground'}`}
                  aria-hidden="true"
                />
                <span className="sr-only">
                  Glass {i + 1}: {filled >= 1 ? 'done' : filled > 0 ? 'half' : 'empty'}
                </span>
              </li>
            )
          })}
        </ol>

        <div className="flex flex-col gap-3">
          <Button size="lg" className="h-14 rounded-2xl text-base" onClick={() => addGlasses(1)}>
            <Plus className="size-5" aria-hidden="true" />
            Add a glass
          </Button>
          <div className="grid grid-cols-3 gap-2">
            <Button variant="outline" className="h-11 rounded-xl" onClick={() => addGlasses(0.5)}>
              Half glass
            </Button>
            <Button variant="outline" className="h-11 rounded-xl" onClick={() => addGlasses(2)}>
              Bottle (2)
            </Button>
            <Button
              variant="ghost"
              className="h-11 rounded-xl"
              disabled={!last}
              onClick={() => last && removeEntry(last.id)}
            >
              <Undo2 className="size-4" aria-hidden="true" />
              Undo
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

export function TodayLog({ entries }: { entries: Entry[] }) {
  return (
    <section aria-labelledby="log-heading" className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-6">
      <h2 id="log-heading" className="font-heading text-lg font-semibold text-foreground">
        {"Today's log"}
      </h2>
      {entries.length === 0 ? (
        <p className="text-sm leading-relaxed text-muted-foreground">No water logged yet today.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {[...entries].reverse().map((e) => (
            <li key={e.id} className="flex items-center justify-between py-2.5">
              <div className="flex items-center gap-3">
                <span className="flex size-8 items-center justify-center rounded-full bg-muted">
                  <GlassWater className="size-4 text-primary" aria-hidden="true" />
                </span>
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-foreground">
                    {formatGlasses(e.glasses)} {e.glasses === 1 ? 'glass' : 'glasses'}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(e.time).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                  </span>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Remove entry from ${new Date(e.time).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`}
                onClick={() => removeEntry(e.id)}
              >
                <Minus className="size-4" aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

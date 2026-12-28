type Props = {
  progress: number
}

export function WaterGlass({ progress }: Props) {
  const level = Math.min(1, Math.max(0, progress))
  const top = 24
  const bottom = 276
  const waterY = bottom - (bottom - top) * level

  return (
    <svg
      viewBox="0 0 220 300"
      className="h-72 w-auto md:h-80"
      role="img"
      aria-label={`Glass is ${Math.round(level * 100)} percent full`}
    >
      <defs>
        <clipPath id="glass-shape">
          <path d="M20 16 L200 16 L178 284 Q176 292 168 292 L52 292 Q44 292 42 284 Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#glass-shape)">
        <rect x="0" y="0" width="220" height="300" className="fill-muted" />
        <g
          className="transition-transform duration-1000 ease-out"
          style={{ transform: `translateY(${waterY}px)` }}
        >
          <path
            className="wave fill-accent"
            d="M0 10 Q 27.5 0 55 10 T 110 10 T 165 10 T 220 10 T 275 10 T 330 10 T 385 10 T 440 10 V 320 H 0 Z"
          />
          <path
            className="wave-slow fill-primary"
            d="M0 16 Q 27.5 6 55 16 T 110 16 T 165 16 T 220 16 T 275 16 T 330 16 T 385 16 T 440 16 V 320 H 0 Z"
          />
        </g>
      </g>
      <path
        d="M20 16 L200 16 L178 284 Q176 292 168 292 L52 292 Q44 292 42 284 Z"
        className="fill-none stroke-foreground"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M40 40 L54 250"
        className="stroke-background"
        strokeWidth="6"
        strokeLinecap="round"
        opacity="0.6"
      />
    </svg>
  )
}

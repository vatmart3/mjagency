const base = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

export const IconToday = () => (
  <svg {...base}>
    <path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" />
  </svg>
)
export const IconWeek = () => (
  <svg {...base}>
    <rect x="3.5" y="5" width="17" height="15" rx="2" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </svg>
)
export const IconTracking = () => (
  <svg {...base}>
    <rect x="3.5" y="4.5" width="17" height="16" rx="2" />
    <path d="M3.5 9.5h17" />
    <circle cx="8.5" cy="14" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="12" cy="14" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="15.5" cy="17" r="1.2" fill="currentColor" stroke="none" />
  </svg>
)
export const IconProgress = () => (
  <svg {...base}>
    <path d="M4 19h16M5 15l4.5-5 4 3.5L19.5 6" />
  </svg>
)
export const IconSettings = () => (
  <svg {...base}>
    <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
    <circle cx="16" cy="7" r="2" />
    <circle cx="10" cy="17" r="2" />
  </svg>
)
export const IconCheck = () => (
  <svg {...base} strokeWidth={3}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
)
export const IconMinus = () => (
  <svg {...base} strokeWidth={2.5}>
    <path d="M6 12h12" />
  </svg>
)
export const IconPlus = () => (
  <svg {...base} strokeWidth={2.5}>
    <path d="M12 6v12M6 12h12" />
  </svg>
)
export const IconLeft = () => (
  <svg {...base}>
    <path d="M15 5l-7 7 7 7" />
  </svg>
)
export const IconRight = () => (
  <svg {...base}>
    <path d="M9 5l7 7-7 7" />
  </svg>
)
export const IconUp = () => (
  <svg {...base}>
    <path d="M6 15l6-6 6 6" />
  </svg>
)
export const IconDown = () => (
  <svg {...base}>
    <path d="M6 9l6 6 6-6" />
  </svg>
)

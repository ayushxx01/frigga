function SvgIcon({ children }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  )
}

export function GridIcon() {
  return (
    <SvgIcon>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </SvgIcon>
  )
}

export function SuitcaseIcon() {
  return (
    <SvgIcon>
      <rect x="2.5" y="7" width="19" height="13" rx="2.5" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M2.5 13h19" />
    </SvgIcon>
  )
}

export function MapPinIcon() {
  return (
    <SvgIcon>
      <path d="M12 21s-7-5.6-7-11a7 7 0 0 1 14 0c0 5.4-7 11-7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </SvgIcon>
  )
}

export function CalendarIcon() {
  return (
    <SvgIcon>
      <rect x="3" y="4.5" width="18" height="17" rx="2.5" />
      <path d="M3 9.5h18" />
      <path d="M8 2.5v4" />
      <path d="M16 2.5v4" />
    </SvgIcon>
  )
}

export function ActivityIcon() {
  return (
    <SvgIcon>
      <path d="M2.5 12h4l2.5-6 4 12 2.5-6h6" />
    </SvgIcon>
  )
}

export function PlusIcon() {
  return (
    <SvgIcon>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </SvgIcon>
  )
}

export function CloseIcon() {
  return (
    <SvgIcon>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </SvgIcon>
  )
}

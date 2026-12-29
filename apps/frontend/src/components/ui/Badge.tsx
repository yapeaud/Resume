import type { ReactNode } from 'react'

export function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block rounded-full border border-line bg-page px-3 py-1 text-sm text-muted">
      {children}
    </span>
  )
}

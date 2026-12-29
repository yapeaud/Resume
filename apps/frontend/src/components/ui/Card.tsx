import type { ReactNode } from 'react'

export function Card({ children }: { children: ReactNode }) {
  return <div className="relative h-full rounded-xl border border-line bg-panel p-6">{children}</div>
}

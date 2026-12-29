import { useId, type ReactNode } from 'react'

export function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="mt-14">
      <h2 id={id} className="mb-6 text-2xl font-semibold">
        {title}
      </h2>
      {children}
    </section>
  )
}

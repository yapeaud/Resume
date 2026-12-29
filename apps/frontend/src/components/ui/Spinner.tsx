export function Spinner({ label = 'Chargement' }: { label?: string }) {
  return (
    <div role="status" className="flex justify-center py-16">
      <span className="size-8 animate-spin rounded-full border-4 border-line border-t-accent motion-reduce:animate-none" />
      <span className="sr-only">{label}</span>
    </div>
  )
}

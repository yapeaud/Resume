export type ButtonVariant = 'primary' | 'secondary' | 'danger'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-on-accent hover:bg-accent-strong',
  secondary: 'border border-line bg-page text-ink hover:bg-panel',
  danger: 'border border-danger bg-page text-danger hover:bg-panel',
}

export const buttonClass = (variant: ButtonVariant) =>
  `inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 py-2 font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]}`

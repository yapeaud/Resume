import type { ComponentProps } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { buttonClass, type ButtonVariant } from './button-styles'

type Variant = { variant?: ButtonVariant }

export function Button({
  variant = 'primary',
  type = 'button',
  ...props
}: Omit<ComponentProps<'button'>, 'className'> & Variant) {
  return <button type={type} className={buttonClass(variant)} {...props} />
}

/** Lien interne qui a l'apparence d'un bouton. */
export function ButtonLink({ variant = 'primary', ...props }: Omit<LinkProps, 'className'> & Variant) {
  return <Link className={buttonClass(variant)} {...props} />
}

/** Lien vers un autre site, ouvert dans un nouvel onglet. */
export function ExternalButtonLink({ variant = 'secondary', href, children }: Variant & { href: string; children: string }) {
  return (
    <a className={buttonClass(variant)} href={href} target="_blank" rel="noreferrer">
      {children}
      <span className="sr-only"> (nouvel onglet)</span>
    </a>
  )
}

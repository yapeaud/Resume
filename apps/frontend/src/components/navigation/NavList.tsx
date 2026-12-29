import { NavLink } from 'react-router-dom'
import type { NavItem } from './links'

type Props = { items: NavItem[]; direction: 'row' | 'column'; onNavigate?: () => void }

export function NavList({ items, direction, onNavigate }: Props) {
  return (
    <ul className={direction === 'row' ? 'flex gap-1' : 'flex flex-col gap-1'}>
      {items.map(({ to, label, end }) => (
        <li key={to}>
          <NavLink
            to={to}
            end={end}
            onClick={onNavigate}
            className="flex min-h-11 items-center rounded-lg px-4 text-muted hover:bg-panel hover:text-ink aria-[current=page]:font-semibold aria-[current=page]:text-accent"
          >
            {label}
          </NavLink>
        </li>
      ))}
    </ul>
  )
}

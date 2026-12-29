import { Menu, X } from 'lucide-react'
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import type { NavItem } from './links'
import { NavList } from './NavList'

type Props = { label: string; items: NavItem[]; children?: ReactNode }

/** Se place dans un parent en position relative ou sticky : le panneau s'ouvre sous celui-ci. */
export function MobileMenu({ label, items, children }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const panelId = useId()
  const Icon = isOpen ? X : Menu

  function closeOnEscape(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !isOpen) return
    setIsOpen(false)
    button.current?.focus()
  }

  return (
    <div onKeyDown={closeOnEscape}>
      <button
        ref={button}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-label={isOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
        onClick={() => setIsOpen(!isOpen)}
        className="flex size-11 items-center justify-center rounded-lg hover:bg-panel"
      >
        <Icon aria-hidden="true" />
      </button>
      <div
        id={panelId}
        hidden={!isOpen}
        className="absolute inset-x-0 top-full border-b border-line bg-page p-4 shadow-lg"
      >
        <nav aria-label={label}>
          <NavList items={items} direction="column" onNavigate={() => setIsOpen(false)} />
        </nav>
        {children}
      </div>
    </div>
  )
}

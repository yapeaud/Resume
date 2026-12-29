import { useLogout, useSession } from '../../hooks/useAuth'
import { Button } from '../ui/Button'
import { ErrorMessage } from '../ui/ErrorMessage'
import { adminLinks } from './links'
import { MobileMenu } from './MobileMenu'
import { NavList } from './NavList'

function AccountPanel() {
  const { data: user } = useSession()
  const logout = useLogout()
  return (
    <div className="mt-4 space-y-3 border-t border-line pt-4">
      <p className="truncate px-4 text-sm text-muted">{user?.email}</p>
      <Button variant="secondary" disabled={logout.isPending} onClick={() => logout.mutate()}>
        Se déconnecter
      </Button>
      <ErrorMessage error={logout.error} />
    </div>
  )
}

/** Barre supérieure sur petit écran, menu latéral sur grand écran. */
export function AdminNavigation() {
  return (
    <>
      <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-line bg-page px-4 lg:hidden">
        <span className="font-bold">Administration</span>
        <MobileMenu label="Navigation mobile" items={adminLinks}>
          <AccountPanel />
        </MobileMenu>
      </header>
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 overflow-y-auto border-r border-line p-4 lg:block">
        <p className="px-4 py-3 text-lg font-bold">Administration</p>
        <nav aria-label="Navigation principale">
          <NavList items={adminLinks} direction="column" />
        </nav>
        <AccountPanel />
      </aside>
    </>
  )
}

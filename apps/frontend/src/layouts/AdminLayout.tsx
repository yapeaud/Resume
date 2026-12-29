import { Outlet } from 'react-router-dom'
import { AdminNavigation } from '../components/navigation/AdminNavigation'
import { SkipLink } from '../components/navigation/SkipLink'

export function AdminLayout() {
  return (
    <div className="min-h-screen lg:flex">
      <SkipLink />
      <AdminNavigation />
      <main id="contenu" tabIndex={-1} className="min-w-0 flex-1 px-4 py-10 outline-none sm:px-8">
        <Outlet />
      </main>
    </div>
  )
}

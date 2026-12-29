import { Link } from 'react-router-dom'
import { profile } from '../../content/profile'
import { paths } from '../../routes/paths'
import { publicLinks } from './links'
import { MobileMenu } from './MobileMenu'
import { NavList } from './NavList'

export function Header() {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-page">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to={paths.home} className="truncate text-lg font-bold">
          {profile.name}
        </Link>
        <nav aria-label="Navigation principale" className="hidden md:block">
          <NavList items={publicLinks} direction="row" />
        </nav>
        <div className="md:hidden">
          <MobileMenu label="Navigation mobile" items={publicLinks} />
        </div>
      </div>
    </header>
  )
}

import { Outlet } from 'react-router-dom'
import { Footer } from '../components/navigation/Footer'
import { Header } from '../components/navigation/Header'
import { SkipLink } from '../components/navigation/SkipLink'

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <SkipLink />
      <Header />
      <main id="contenu" tabIndex={-1} className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 outline-none sm:px-6 sm:py-16">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

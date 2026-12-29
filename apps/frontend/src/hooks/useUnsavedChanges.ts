import { useEffect, useRef } from 'react'
import { useBlocker } from 'react-router-dom'

/** Retient l'utilisateur sur la page tant que hasChanges est vrai. */
export function useUnsavedChanges(hasChanges: boolean) {
  const canLeave = useRef(false)
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      hasChanges && !canLeave.current && currentLocation.pathname !== nextLocation.pathname,
  )

  // Fermeture de l'onglet ou rechargement : le navigateur affiche son propre message.
  useEffect(() => {
    if (!hasChanges) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [hasChanges])

  return {
    blocker,
    /** À appeler après l'enregistrement, juste avant de changer de page. */
    allowLeaving: () => {
      canLeave.current = true
    },
  }
}

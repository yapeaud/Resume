import { cleanup, configure } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// Le premier chargement d'une page à la demande peut dépasser la seconde prévue par défaut.
configure({ asyncUtilTimeout: 10_000 })

// jsdom ne sait pas faire défiler la page.
window.scrollTo = vi.fn()

afterEach(cleanup)

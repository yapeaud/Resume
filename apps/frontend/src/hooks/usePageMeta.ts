import { useEffect } from 'react'
import { profile } from '../content/profile'

export function usePageMeta(title: string, description: string = profile.introduction) {
  useEffect(() => {
    document.title = `${title} | ${profile.name}`
    document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  }, [title, description])
}

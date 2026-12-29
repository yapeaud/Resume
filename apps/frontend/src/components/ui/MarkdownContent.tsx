import Markdown, { type Components } from 'react-markdown'

// La page a déjà son h1 : un titre de niveau 1 dans le contenu devient un h2.
const components: Components = { h1: 'h2' }

export function MarkdownContent({ children }: { children: string }) {
  return (
    <div className="prose max-w-3xl">
      <Markdown components={components}>{children}</Markdown>
    </div>
  )
}

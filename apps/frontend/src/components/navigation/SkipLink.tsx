/** Permet au clavier d'atteindre directement le contenu, dont l'élément porte id="contenu". */
export function SkipLink() {
  return (
    <a
      href="#contenu"
      className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-20 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent"
    >
      Aller au contenu
    </a>
  )
}

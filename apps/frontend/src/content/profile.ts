/**
 * TEXTES PROVISOIRES : remplacez tout ce qui suit par vos informations.
 * C'est le seul fichier à modifier. Une liste vide ([]) masque la section concernée.
 */

export type Profile = {
  name: string
  headline: string
  introduction: string
  /** Un élément par paragraphe. */
  about: string[]
  skills: { category: string; items: string[] }[]
  experiences: { role: string; company: string; period: string; description: string }[]
  education: { degree: string; school: string; period: string }[]
  /** Exemple : { label: 'GitHub', url: 'https://github.com/votre-compte' } */
  links: { label: string; url: string }[]
}

export const profile: Profile = {
  name: 'Votre nom',
  headline: 'Votre titre professionnel',
  introduction:
    'Texte provisoire : présentez en une ou deux phrases ce que vous faites et pour qui.',
  about: [
    'Texte provisoire : décrivez votre parcours et ce qui vous a amené à votre métier.',
    'Texte provisoire : expliquez votre façon de travailler et ce que vous recherchez.',
  ],
  skills: [
    { category: 'Première catégorie', items: ['Compétence 1', 'Compétence 2', 'Compétence 3'] },
    { category: 'Deuxième catégorie', items: ['Compétence 4', 'Compétence 5'] },
  ],
  experiences: [
    {
      role: 'Poste occupé',
      company: 'Nom de l\'entreprise',
      period: 'Début – Fin',
      description: 'Texte provisoire : vos missions et vos résultats.',
    },
  ],
  education: [{ degree: 'Diplôme obtenu', school: 'Nom de l\'école', period: 'Début – Fin' }],
  links: [],
}

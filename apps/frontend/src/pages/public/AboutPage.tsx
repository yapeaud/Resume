import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { Section } from '../../components/ui/Section'
import { profile } from '../../content/profile'
import { usePageMeta } from '../../hooks/usePageMeta'

export function AboutPage() {
  usePageMeta('À propos')
  const { about, skills, experiences, education } = profile

  return (
    <>
      <PageHeader title="À propos" description={profile.headline} />
      <div className="max-w-2xl space-y-4 text-lg leading-relaxed">
        {about.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      {skills.length > 0 && (
        <Section title="Compétences">
          <div className="grid gap-6 sm:grid-cols-2">
            {skills.map(({ category, items }) => (
              <Card key={category}>
                <h3 className="mb-4 font-semibold">{category}</h3>
                <ul className="flex flex-wrap gap-2">
                  {items.map((item) => (
                    <li key={item}>
                      <Badge>{item}</Badge>
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </Section>
      )}

      {experiences.length > 0 && (
        <Section title="Expériences">
          <ol className="space-y-8 border-l-2 border-line pl-6">
            {experiences.map(({ role, company, period, description }) => (
              <li key={`${role}-${company}-${period}`}>
                <p className="text-sm text-muted">{period}</p>
                <h3 className="mt-1 text-lg font-semibold">
                  {role}, {company}
                </h3>
                <p className="mt-2 max-w-2xl text-muted">{description}</p>
              </li>
            ))}
          </ol>
        </Section>
      )}

      {education.length > 0 && (
        <Section title="Formation">
          <ol className="space-y-6 border-l-2 border-line pl-6">
            {education.map(({ degree, school, period }) => (
              <li key={`${degree}-${school}-${period}`}>
                <p className="text-sm text-muted">{period}</p>
                <h3 className="mt-1 text-lg font-semibold">
                  {degree}, {school}
                </h3>
              </li>
            ))}
          </ol>
        </Section>
      )}
    </>
  )
}

import { ProjectForm } from '../../components/features/ProjectForm'
import { PageHeader } from '../../components/ui/PageHeader'
import { useCreateProject } from '../../hooks/useAdminProjects'
import { usePageMeta } from '../../hooks/usePageMeta'

export function NewProjectPage() {
  usePageMeta('Nouveau projet')
  const create = useCreateProject()
  return (
    <>
      <PageHeader title="Nouveau projet" />
      <ProjectForm save={create} />
    </>
  )
}

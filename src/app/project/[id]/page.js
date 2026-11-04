import { projects } from '@/data/projects'
import ProjectPageClient from './ProjectPageClient'

export function generateStaticParams() {
  return projects
    .filter((project) => !project.hidden)
    .map((project) => ({ id: project.id }))
}

export default async function ProjectPage({ params }) {
  const { id } = await params
  return <ProjectPageClient projectId={id} />
}

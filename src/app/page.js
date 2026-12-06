import { projects } from '@/data/projects'
import ProjectCard from '@/components/ProjectCard'
import Image from 'next/image'

export default function Home() {
  return (
    <div className="space-y-8">
      <header className="text-center py-4">
        <div className="mb-4 flex justify-center">
          <Image
            src="/logo-2.png"
            alt="Zakir's Portfolio"
            width={995}
            height={314}
            className="h-auto max-w-sm"
            priority
            sizes="(max-width: 384px) 90vw, 384px"
          />
        </div>
        <p className="text-lg text-black">
          <a href="https://www.linkedin.com/in/zakir-g-8976a511/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 hover:underline">
            Zakir Gowani
          </a>
          {' '}is a Staff Software Engineer with 9+ years of professional experience.
        </p>
        <p className="text-lg text-black">Below are software projects I have built or contributed to.</p>
        {/* <p className="text-xl text-gray-600 mb-2">Software projects that I've built or contributed to</p> */}

      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {projects.filter(project => !project.hidden).map((project, index) => (
          <ProjectCard key={project.id} project={project} priority={index < 3} />
        ))}
      </div>
    </div>
  )
}

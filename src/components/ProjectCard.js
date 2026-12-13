import Link from 'next/link'
import CardThumbnail from '@/components/CardThumbnail'

export default function ProjectCard({ project, priority = false }) {
  return (
    <Link href={`/project/${project.id}`} className="group block">
      <div className="bg-white dark:bg-zinc-900/90 rounded-lg border border-gray-200 dark:border-zinc-800 shadow-sm overflow-hidden transition-all duration-300 group-hover:shadow-lg group-hover:-translate-y-1 h-full">
        <div className="p-1.5">
          <div className="relative h-48 w-full bg-gray-100 dark:bg-zinc-800 rounded-lg overflow-hidden">
            <CardThumbnail src={project.mainImage} alt={project.title} priority={priority} />
            {project.youtubeVideoId && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="bg-black bg-opacity-60 rounded-full p-3 transition-all duration-300 group-hover:bg-opacity-80">
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    className="h-8 w-8 text-white" 
                    fill="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path d="M8 5v14l11-7z"/>
                  </svg>
                </div>
              </div>
            )}
          </div>
        </div>
        
                {/* Card Content */}
        <div className="p-6">
          {/* Project "Author" Info */}
          <div className="mb-4">
            <div className="flex items-start justify-between">
              <div className="px-2">
                <h3 className="font-semibold text-gray-900 dark:text-zinc-100 text-lg">
                  {project.title}
                </h3>
                <p className="text-gray-500 dark:text-zinc-400 text-xs">
                  {project.subtitle}
                </p>
              </div>
              
              {/* Project Type and Year Badges */}
               <div className="text-right flex flex-col gap-2 px-2">
                 <span className="badge-type">{project.projectType}</span>
                 <span className="badge-year">{project.year}</span>
               </div>
            </div>
          </div>
          
          {/* Horizontal Divider */}
          <div className="border-t border-gray-100 dark:border-zinc-800 mb-4"></div>
          
          {/* Technologies Section */}
          {project.technologies && (
            <>
              <div className="mb-4">
                <h4 className="text-sm font-semibold text-gray-900 dark:text-zinc-100 mb-3">Technologies</h4>
                <div className="grid grid-cols-2 gap-x-4">
                  {project.technologies.map((tech, index) => (
                    <div key={index} className="flex items-center text-xs text-gray-600 dark:text-zinc-300 mb-1">
                      <span className="mr-2">•</span>
                      {tech}
                    </div>
                  ))}
                </div>
              </div>
              
                             {/* Horizontal Divider */}
               <div className="border-t border-gray-100 dark:border-zinc-800 mb-4"></div>
            </>
          )}
          
          {/* Project Description */}
          <div>
            <p className="text-gray-700 dark:text-zinc-300 text-sm leading-relaxed">
              {(project.description || project.contribution)?.replace(/<br\/>/g, ' ').replace(/<[^>]*>/g, '')}
            </p>
          </div>

        </div>
      </div>
    </Link>
  )
} 
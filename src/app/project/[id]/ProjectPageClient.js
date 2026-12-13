'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link'
import Image from 'next/image'
import { projects } from '@/data/projects'

export default function ProjectPageClient({ projectId }) {
  const project = projects.find(p => p.id === projectId)
  const [carouselOpen, setCarouselOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [loadedImages, setLoadedImages] = useState({});
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const shotsRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!carouselOpen) return;
      
      if (e.key === 'ArrowRight') {
        nextImage(e);
      } else if (e.key === 'ArrowLeft') {
        prevImage(e);
      } else if (e.key === 'Escape') {
        closeCarousel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- keyboard handlers tied to carousel + project images length
  }, [carouselOpen]);

  useEffect(() => {
    setVideoPlaying(false);
    setPosterFailed(false);
    const root = shotsRef.current;
    if (!root) return;
    const imgs = root.querySelectorAll('img[data-shot]');
    const mark = (img) => {
      const key = img.getAttribute('data-shot');
      if (!key) return;
      setLoadedImages((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
    };
    imgs.forEach((img) => {
      if (img.complete && img.naturalWidth > 0) mark(img);
      else img.addEventListener('load', () => mark(img), { once: true });
    });
  }, [projectId]);

  if (!project) {
    return <div>Project not found</div>
  }

  const formatText = (text) => {
    if (!text) return null;
    return text.split('<br/>').map((line, i) => (
      <span key={i}>
        {line}
        {i < text.split('<br/>').length - 1 && <br />}
      </span>
    ));
  };

  const openCarousel = (index) => {
    setCurrentImageIndex(index);
    setCarouselOpen(true);
  };

  const closeCarousel = () => {
    setCarouselOpen(false);
  };

  const nextImage = (e) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev + 1) % project.images.length);
  };

  const prevImage = (e) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev - 1 + project.images.length) % project.images.length);
  };

  return (
    <div className="space-y-8">
      <Link 
        href="/"
        className="inline-flex items-center text-gray-600 hover:text-gray-900 dark:text-zinc-400 dark:hover:text-zinc-100"
      >
        ← Back to Projects Page
      </Link>

      <header className="space-y-4">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-zinc-100">{project.title}</h1>
        
        <div className="flex flex-wrap gap-3">
          <span className="badge-type badge-type-lg">{project.projectType}</span>
          <span className="badge-year badge-year-lg">{project.year}</span>
        </div>

        {project.technologies && (
          <div>
            <h4 className="text-sm font-semibold text-gray-900 dark:text-zinc-100 mb-3">Technologies</h4>
            <div className="grid grid-cols-2 gap-x-8 gap-y-1 w-fit">
              {project.technologies.map((tech, index) => (
                <div key={index} className="flex items-center text-sm text-gray-600 dark:text-zinc-300">
                  <span className="mr-2 text-blue-500 dark:text-blue-400">•</span>
                  {tech}
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="text-gray-600 dark:text-zinc-300">{project.description}</p>
      </header>

      
      {project.contribution && (
        <div className="max-w-none">
          <p className="text-gray-600 dark:text-zinc-300">
            {formatText(project.contribution)}
          </p>
        </div>
      )}

      {project.youtubeVideoId && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-zinc-100">Project Video</h2>
          <div className="max-w-[1100px] mx-auto">
            <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
              {videoPlaying ? (
                <iframe
                  className="absolute top-0 left-0 w-full h-full rounded-lg border border-gray-200 dark:border-zinc-800"
                  src={`https://www.youtube.com/embed/${project.youtubeVideoId}?autoplay=1`}
                  title={`${project.title} Video`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                ></iframe>
              ) : (
                <button
                  type="button"
                  className="absolute inset-0 overflow-hidden rounded-lg border border-gray-200 dark:border-zinc-800 bg-gray-100 dark:bg-zinc-800"
                  onClick={() => setVideoPlaying(true)}
                  aria-label={`Play ${project.title} video`}
                >
                  <img
                    src={`https://i.ytimg.com/vi/${project.youtubeVideoId}/${posterFailed ? 'hqdefault' : 'maxresdefault'}.jpg`}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover"
                    onError={() => setPosterFailed(true)}
                  />
                  <span className="absolute inset-0 bg-black/25" />
                  <span className="relative z-10 mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-black/60">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z"/>
                    </svg>
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {project.links && project.links.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-zinc-100">Related Links</h2>
          <div className="flex flex-col space-y-2">
            {project.links.map((link, index) => (
              <a
                key={index}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 hover:underline"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
                {link.title}
              </a>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-zinc-100">Project Images</h2>
        <div ref={shotsRef} className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {project.images.map((image, index) => (
          <div 
            key={index} 
            className="relative aspect-video cursor-pointer overflow-hidden rounded-lg border border-gray-200 dark:border-zinc-800 bg-gray-100 dark:bg-zinc-800 transition-transform hover:scale-105"
            onClick={() => openCarousel(index)}
          >
            <div
              className={`skeleton-shimmer absolute inset-0 transition-opacity duration-500 ${loadedImages[image] ? 'opacity-0' : 'opacity-100'}`}
              aria-hidden="true"
            />
            <Image
              src={image}
              alt={`${project.title} screenshot ${index + 1}`}
              fill
              priority={index === 0}
              sizes="(max-width: 768px) 100vw, 600px"
              data-shot={image}
              className={`object-cover transition-opacity duration-500 ${loadedImages[image] ? 'opacity-100' : 'opacity-0'}`}
              onLoad={() => setLoadedImages(prev => ({ ...prev, [image]: true }))}
            />
          </div>
        ))}
        </div>
      </div>
      
      {project.contributionHTML && (
        <div className="max-w-none mt-12">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-zinc-100 mb-6">Project Details</h2>
          <div 
            dangerouslySetInnerHTML={{ __html: project.contributionHTML }}
            className="contribution-content" 
          />
        </div>
      )}

      {carouselOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-80 z-50 flex items-center justify-center p-4"
          onClick={closeCarousel}
        >
          <div className="relative max-w-5xl max-h-[90vh] w-full">
            <button 
              className="absolute top-4 right-4 text-white z-10 bg-black bg-opacity-50 rounded-full p-2 hover:bg-opacity-70"
              onClick={closeCarousel}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            
            <button 
              className="absolute left-4 top-1/2 -translate-y-1/2 text-white z-10 bg-black bg-opacity-50 rounded-full p-2 hover:bg-opacity-70"
              onClick={prevImage}
              aria-label="Previous image"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            
            <button 
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white z-10 bg-black bg-opacity-50 rounded-full p-2 hover:bg-opacity-70"
              onClick={nextImage}
              aria-label="Next image"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
            
            <div className="relative h-full aspect-video">
              <Image
                src={project.images[currentImageIndex]}
                alt={`${project.title} screenshot ${currentImageIndex + 1}`}
                fill
                sizes="(max-width: 1280px) 100vw, 1024px"
                className="object-contain rounded-lg"
              />
            </div>
            
            <div className="mt-4 text-center text-white">
              <p>{currentImageIndex + 1} / {project.images.length}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

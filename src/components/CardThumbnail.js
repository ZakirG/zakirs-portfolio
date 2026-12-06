'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'

export default function CardThumbnail({ src, alt, priority = false }) {
  const frameRef = useRef(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const img = frameRef.current?.querySelector('img')
    if (!img) return
    const markLoaded = () => setLoaded(true)
    if (img.complete && img.naturalWidth > 0) {
      markLoaded()
      return
    }
    img.addEventListener('load', markLoaded)
    return () => img.removeEventListener('load', markLoaded)
  }, [src])

  return (
    <div ref={frameRef} className="absolute inset-0">
      <div
        className={`skeleton-shimmer absolute inset-0 transition-opacity duration-500 ${loaded ? 'opacity-0' : 'opacity-100'}`}
        aria-hidden="true"
      />
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes="(max-width: 768px) 92vw, (max-width: 1200px) 46vw, 400px"
        className={`object-cover transition-[opacity,transform] duration-500 ease-out group-hover:scale-105 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  )
}

'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export default function PageTransition({ children }) {
  const pathname = usePathname();
  const wrapperRef = useRef(null);
  const skipFirst = useRef(true);

  useEffect(() => {
    if (skipFirst.current) {
      skipFirst.current = false;
      return;
    }
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    wrapper.style.animation = 'none';
    void wrapper.offsetHeight;
    wrapper.style.animation = 'fadeIn 0.35s ease-out forwards';
  }, [pathname]);

  return (
    <div ref={wrapperRef}>
      {children}
    </div>
  );
}

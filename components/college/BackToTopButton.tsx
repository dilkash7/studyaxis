'use client';
import { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';

export default function BackToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 360);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      title="Back to top"
      className="fixed left-4 bottom-[calc(5rem+env(safe-area-inset-bottom,0px))] md:bottom-16 z-30 w-10 h-10 rounded-full bg-white hover:bg-[#F7F9FC] text-[#10284B] border border-[#E5EAF0] shadow-md flex items-center justify-center transition cursor-pointer"
    >
      <ArrowUp size={17} />
    </button>
  );
}

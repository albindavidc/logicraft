import { useEffect, useRef, useState, type ReactNode } from 'react';

interface LazySheetBodyProps {
  /** Mount immediately without waiting for scroll proximity. */
  eager: boolean;
  /** Number of placeholder slots to mirror while off-screen. */
  placeholderCount: number;
  children: ReactNode;
}

/**
 * Defers mounting off-screen formula sheets until they approach the viewport
 * (800px lookahead) so the initial load only renders visible equations. Once
 * mounted, a sheet stays mounted for instant scrolling back and forth.
 */
export default function LazySheetBody({
  eager,
  placeholderCount,
  children,
}: LazySheetBodyProps) {
  const [isMounted, setIsMounted] = useState(eager);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (eager) {
      setIsMounted(true);
    }
  }, [eager]);

  useEffect(() => {
    if (isMounted) return;
    const node = sentinelRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsMounted(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsMounted(true);
          observer.disconnect();
        }
      },
      { rootMargin: '800px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isMounted]);

  if (isMounted) {
    return <>{children}</>;
  }

  const slots = Math.min(Math.max(placeholderCount, 1), 8);

  return (
    <div
      ref={sentinelRef}
      aria-hidden="true"
      className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
    >
      {Array.from({ length: slots }, (_, idx) => (
        <div
          key={idx}
          className="h-[118px] rounded-xl border border-white/[0.05] bg-[#0F131B]/70"
        />
      ))}
    </div>
  );
}

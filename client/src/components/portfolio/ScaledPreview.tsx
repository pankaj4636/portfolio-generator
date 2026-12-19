'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Renders children at a fixed "desktop" width and scales them down to fit the container,
 * so theme previews look exactly like the real page. Themes size their type with
 * container-query units, so they lay out correctly at the virtual width.
 */
export default function ScaledPreview({
  children,
  width = 1280,
  height,
  className = ''
}: {
  children: ReactNode;
  width?: number;
  /** Fixed virtual height (crops). Omit to show the whole page at its real height. */
  height?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.3);
  const [contentHeight, setContentHeight] = useState(height ?? 2000);

  useEffect(() => {
    const el = ref.current;
    const content = inner.current;
    if (!el || !content) return;
    const update = () => {
      setScale(el.clientWidth / width);
      if (height === undefined) setContentHeight(content.scrollHeight);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    observer.observe(content);
    return () => observer.disconnect();
  }, [width, height]);

  const virtualHeight = height ?? contentHeight;

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`} style={{ height: virtualHeight * scale }}>
      <div
        ref={inner}
        aria-hidden
        inert
        className="pointer-events-none absolute left-0 top-0 origin-top-left select-none"
        style={{ width, height: height, transform: `scale(${scale})` }}
      >
        {children}
      </div>
    </div>
  );
}

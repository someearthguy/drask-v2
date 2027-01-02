"use client"

import { useEffect, useRef, useState } from "react"

type LazyMapProps = {
  src: string
  title: string
  loadingLabel: string
}

/** Loads the map iframe only when it comes near the viewport. */
export function LazyMap({ src, title, loadingLabel }: LazyMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const node = containerRef.current
    if (!node) return
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: "300px 0px" },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={containerRef}
      className="relative h-full min-h-[320px] overflow-hidden rounded-lg border border-border bg-surface shadow-2xs md:min-h-[420px]"
    >
      {visible ? (
        <iframe
          src={src}
          title={title}
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
          onLoad={() => setLoaded(true)}
          className="absolute inset-0 h-full w-full border-0"
        />
      ) : null}
      {visible && loaded ? null : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center text-base text-muted-foreground"
        >
          {loadingLabel}
        </div>
      )}
    </div>
  )
}

'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * A post's own cover, from the platform's embed, shrunk to fit a strip card. It mounts only
 * after the page has finished loading and the card is on screen, so the front page's first
 * paint never waits for Instagram.
 */
export function ReelThumb({ src }: { src: string }) {
  const box = useRef<HTMLSpanElement>(null)
  const [show, setShow] = useState(false)

  useEffect(() => {
    const el = box.current
    if (!el) return
    let observer: IntersectionObserver | undefined
    const start = () => {
      observer = new IntersectionObserver(
        (entries) => entries.some((e) => e.isIntersecting) && setShow(true),
        {
          rootMargin: '0px 200px',
        },
      )
      observer.observe(el)
    }
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    return () => {
      window.removeEventListener('load', start)
      observer?.disconnect()
    }
  }, [])

  return (
    <span ref={box} className="reelthumb hatch" aria-hidden="true">
      {show && <iframe src={src} title="" tabIndex={-1} loading="lazy" scrolling="no" />}
    </span>
  )
}

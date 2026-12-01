import { Fragment, useEffect, useRef, useState } from 'react'

interface Props {
  children: string
  className?: string
}

/** Scroll-triggered, word-by-word reveal inspired by the supplied TextGenerateEffect demo. */
export function TextGenerateEffect({ children, className = '' }: Props) {
  const elementRef = useRef<HTMLSpanElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const element = elementRef.current
    if (!element) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reduceMotion.matches || !('IntersectionObserver' in window)) {
      setVisible(true)
      return
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setVisible(true)
      observer.unobserve(entry.target)
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const words = children.trim().split(/\s+/)
  return (
    <span ref={elementRef} className={`text-generate-effect ${visible ? 'is-visible' : ''} ${className}`.trim()}>
      {words.map((word, index) => <Fragment key={`${index}-${word}`}><span className="text-generate-word" style={{ transitionDelay: `${Math.min(index * .028, .7)}s` }}>{word}</span>{index < words.length - 1 ? ' ' : null}</Fragment>)}
    </span>
  )
}

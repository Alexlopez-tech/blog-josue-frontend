import { useEffect, useMemo, useRef } from 'react'
import DOMPurify from 'dompurify'
import hljs from 'highlight.js/lib/common'

DOMPurify.addHook('afterSanitizeAttributes', (node) => {
  if (node.tagName === 'A' && node.getAttribute('target') === '_blank') node.setAttribute('rel', 'noopener noreferrer')
})

/** Renders sanitized editor HTML and applies syntax highlighting to code blocks. */
export default function RichContent({ html }) {
  const ref = useRef(null)
  const clean = useMemo(() => DOMPurify.sanitize(html || '', { ADD_ATTR: ['target'] }), [html])

  useEffect(() => {
    ref.current?.querySelectorAll('pre code').forEach((el) => {
      el.removeAttribute('data-highlighted')
      hljs.highlightElement(el)
    })
  }, [clean])

  return <div ref={ref} className="rich" dangerouslySetInnerHTML={{ __html: clean }} />
}

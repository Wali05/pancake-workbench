import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { Source } from '../data'

export function SourceTag({ source }: { source: Source }) {
  return <span className={`tag source-${source.toLowerCase()}`}>{source}</span>
}

export function PageHeader({ title, children }: { title: string; children: ReactNode }) {
  return (
    <header className="page-header">
      <h1>{title}</h1>
      <p>{children}</p>
    </header>
  )
}

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')

  useEffect(() => setState('idle'), [text])
  useEffect(() => {
    if (state === 'idle') return
    const timer = window.setTimeout(() => setState('idle'), 1800)
    return () => window.clearTimeout(timer)
  }, [state])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setState('copied')
    } catch {
      setState('failed')
    }
  }
  return (
    <button type="button" className="button small" onClick={copy} aria-label={state === 'idle' ? label : undefined}>
      <span aria-live="polite">{state === 'idle' ? 'Copy' : state === 'copied' ? 'Copied' : 'Copy failed'}</span>
    </button>
  )
}

const TOKEN = /("(?:\\.|[^"\\])*")(\s*:)?|\b(?:true|false|null)\b|-?\d+(?:\.\d+)?/g

function highlight(json: string): ReactNode[] {
  const out: ReactNode[] = []
  let last = 0
  for (const match of json.matchAll(TOKEN)) {
    const [token, string, colon] = match
    if (match.index > last) out.push(json.slice(last, match.index))
    const kind = string ? (colon ? 'key' : 'string') : 'literal'
    out.push(<span key={match.index} className={`json-${kind}`}>{string ?? token}</span>)
    if (colon) out.push(colon)
    last = match.index + token.length
  }
  out.push(json.slice(last))
  return out
}

export function JsonPanel({ title, value }: { title: string; value: unknown }) {
  const json = JSON.stringify(value, null, 2)
  return (
    <section className="panel json-panel" aria-label={title}>
      <div className="panel-bar">
        <h2>{title}</h2>
        <CopyButton text={json} label={`Copy ${title.toLowerCase()}`} />
      </div>
      <pre tabIndex={0} aria-label={`${title} JSON`}><code>{highlight(json)}</code></pre>
    </section>
  )
}

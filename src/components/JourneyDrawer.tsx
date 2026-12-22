import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { contacts, EVENT_TYPES, getAccount, getContact, journeyFor } from '../data'
import { formatDate, money, plural } from '../format'
import { SourceTag } from './ui'

export interface JourneyTarget {
  accountId: string
  /** Events to mark in the timeline, and why. */
  highlight: string[]
  highlightLabel: string
}

export function JourneyDrawer({ target, onClose }: { target: JourneyTarget; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const [newestFirst, setNewestFirst] = useState(false)

  const account = getAccount(target.accountId)
  const people = contacts.filter((c) => c.accountId === account.id)
  const journey = useMemo(() => {
    const items = journeyFor(account.id)
    return newestFirst ? items.reverse() : items
  }, [account.id, newestFirst])

  // A modal <dialog> gives us the focus trap, Esc to close and focus return.
  // Layout effect: cleanup must close it before React detaches the node, or focus is lost.
  useLayoutEffect(() => {
    const el = dialog.current
    if (!el) return
    const root = document.documentElement
    // Reserve the page scrollbar's width so the page does not shift behind the drawer.
    root.style.paddingRight = `${window.innerWidth - root.clientWidth}px`
    root.classList.add('drawer-open')
    el.showModal()
    const first = el.querySelector<HTMLElement>('.is-highlighted')
    if (first && scroller.current) scroller.current.scrollTop = first.offsetTop - 72
    return () => {
      root.classList.remove('drawer-open')
      root.style.paddingRight = ''
      el.close()
    }
  }, [])

  const facts: [string, string][] = [
    ['Stage', account.stage],
    ['Plan', account.plan ?? 'None'],
    ['MRR', money(account.mrr)],
    ['Owner', account.owner],
    ['Employees', account.employees.toLocaleString('en-US')],
    ['Renewal', account.renewal ? formatDate(account.renewal) : 'None'],
  ]

  return (
    <dialog
      ref={dialog}
      className="drawer"
      aria-labelledby="drawer-title"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClose={() => {
        // Browsers may force-close on repeated Esc; keep React state in step.
        if (dialog.current && !dialog.current.open) onClose()
      }}
      onClick={(e) => {
        if (e.target === dialog.current) onClose()
      }}
    >
      <div className="drawer-body">
        <div className="drawer-head">
          <div>
            <h2 id="drawer-title">{account.name}</h2>
            <p className="muted">{account.industry} · {account.domain}</p>
          </div>
          <button type="button" className="button small" onClick={onClose} aria-label="Close account journey">Close</button>
        </div>

        <dl className="facts">
          {facts.map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>

        <div className="drawer-scroll" ref={scroller}>
          <h3>People</h3>
          <ul className="people">
            {people.map((p) => (
              <li key={p.id}>
                <strong>{p.name}</strong>, {p.title}
                {p.championAt && <span className="muted"> · past champion at {getAccount(p.championAt).name}</span>}
              </li>
            ))}
          </ul>

          <div className="timeline-head">
            <h3>Journey <span className="muted">{plural(journey.length, 'touchpoint')}</span></h3>
            <button type="button" className="link" onClick={() => setNewestFirst((v) => !v)}>
              {newestFirst ? 'Show oldest first' : 'Show newest first'}
            </button>
          </div>
          <ol className="timeline">
            {journey.map(({ event, title, note }) => {
              const marked = target.highlight.includes(event.id)
              const person = getContact(event.contactId)
              return (
                <li key={event.id} className={`source-${event.source.toLowerCase()}${marked ? ' is-highlighted' : ''}`}>
                  <div className="timeline-meta">
                    <time dateTime={event.date}>{formatDate(event.date)}</time>
                    <SourceTag source={event.source} />
                    <span>{EVENT_TYPES[event.type]}</span>
                    {marked && <span className="mark">{target.highlightLabel}</span>}
                  </div>
                  <p className="timeline-title">{title}</p>
                  <p className="muted">{event.detail}</p>
                  {note ? <p className="timeline-note">{note}</p> : person && !title.includes(person.name) && <p className="muted">{person.name}</p>}
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </dialog>
  )
}

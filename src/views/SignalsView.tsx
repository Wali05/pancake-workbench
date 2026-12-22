import { useMemo, useState } from 'react'
import { accounts, EVENT_TYPES, getAccount, getContact, SIGNAL_SOURCES, signals } from '../data'
import type { EventType, Signal, SignalSource } from '../data'
import type { JourneyTarget } from '../components/JourneyDrawer'
import { PageHeader, SourceTag } from '../components/ui'
import { daysAgo, formatShortDate, plural, relativeDay } from '../format'

const RANGES = [
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
  { value: 'all', label: 'Any time' },
]
const NO_FILTERS = { source: 'all' as SignalSource | 'all', type: 'all', account: 'all', range: 'all', query: '' }

const sortedAccounts = [...accounts].sort((a, b) => a.name.localeCompare(b.name))

const searchText = (s: Signal) =>
  [s.title, s.detail, EVENT_TYPES[s.type], getAccount(s.accountId).name, getContact(s.contactId)?.name].join(' ').toLowerCase()

function groupByAge(list: Signal[]) {
  const groups = [
    { label: 'Last 7 days', items: [] as Signal[] },
    { label: '8 to 30 days ago', items: [] as Signal[] },
    { label: 'More than 30 days ago', items: [] as Signal[] },
  ] as const
  for (const s of list) {
    const age = daysAgo(s.date)
    groups[age <= 7 ? 0 : age <= 30 ? 1 : 2].items.push(s)
  }
  return groups.filter((g) => g.items.length > 0)
}

export function SignalsView({ onOpen }: { onOpen: (target: JourneyTarget) => void }) {
  const [filters, setFilters] = useState(NO_FILTERS)
  const update = (patch: Partial<typeof NO_FILTERS>) => setFilters((f) => ({ ...f, ...patch }))

  // Source counts reflect every filter except the source itself.
  const beforeSource = useMemo(() => {
    const query = filters.query.trim().toLowerCase()
    return signals.filter(
      (s) =>
        (filters.type === 'all' || s.type === filters.type) &&
        (filters.account === 'all' || s.accountId === filters.account) &&
        (filters.range === 'all' || daysAgo(s.date) <= Number(filters.range)) &&
        (!query || searchText(s).includes(query)),
    )
  }, [filters.type, filters.account, filters.range, filters.query])

  const visible = beforeSource.filter((s) => filters.source === 'all' || s.source === filters.source)
  const types = [...new Set(signals.filter((s) => filters.source === 'all' || s.source === filters.source).map((s) => s.type))]
    .sort((a, b) => EVENT_TYPES[a].localeCompare(EVENT_TYPES[b]))
  const isFiltered = Object.entries(NO_FILTERS).some(([key, value]) => filters[key as keyof typeof NO_FILTERS] !== value)

  const pickSource = (source: SignalSource | 'all') => {
    const typeStillValid = source === 'all' || signals.some((s) => s.source === source && s.type === filters.type)
    update({ source, type: typeStillValid ? filters.type : 'all' })
  }

  return (
    <>
      <PageHeader title="Signals">
        CRM, product, billing and market signals in one feed. Select a signal to see the account’s full journey.
      </PageHeader>

      <div className="segments" role="group" aria-label="Filter by source">
        {(['all', ...SIGNAL_SOURCES] as const).map((source) => (
          <button
            key={source}
            type="button"
            aria-pressed={filters.source === source}
            className={source === 'all' ? undefined : `source-${source.toLowerCase()}`}
            onClick={() => pickSource(source)}
          >
            {source !== 'all' && <i className="dot" aria-hidden="true" />}
            {source === 'all' ? 'All' : source}
            <span className="count">{source === 'all' ? beforeSource.length : beforeSource.filter((s) => s.source === source).length}</span>
          </button>
        ))}
      </div>

      <div className="filters">
        <label className="field grow">
          <span>Search</span>
          <input type="search" value={filters.query} placeholder="Company, person or keyword" onChange={(e) => update({ query: e.target.value })} />
        </label>
        <label className="field">
          <span>Signal type</span>
          <select value={filters.type} onChange={(e) => update({ type: e.target.value as EventType | 'all' })}>
            <option value="all">All types</option>
            {types.map((t) => <option key={t} value={t}>{EVENT_TYPES[t]}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Account</span>
          <select value={filters.account} onChange={(e) => update({ account: e.target.value })}>
            <option value="all">All accounts</option>
            {sortedAccounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Time range</span>
          <select value={filters.range} onChange={(e) => update({ range: e.target.value })}>
            {RANGES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
        </label>
      </div>

      <div className="result-line">
        <p role="status">{plural(visible.length, 'signal')}</p>
        {isFiltered && <button type="button" className="link" onClick={() => setFilters(NO_FILTERS)}>Clear filters</button>}
      </div>

      {visible.length === 0 ? (
        <div className="panel empty">
          <p><strong>No signals match these filters.</strong></p>
          <p className="muted">Try a wider time range or clear the filters.</p>
        </div>
      ) : (
        groupByAge(visible).map((group) => (
          <section key={group.label} className="feed-group" aria-label={group.label}>
            <h2>{group.label}</h2>
            <ul className="panel feed">
              {group.items.map((s) => (
                <li key={s.id}>
                  <button type="button" onClick={() => onOpen({ accountId: s.accountId, highlight: [s.id], highlightLabel: 'Selected signal' })}>
                    <span className="feed-main">
                      <span className="feed-account">{getAccount(s.accountId).name}</span>
                      <span className="feed-title">{s.title}</span>
                      <span className="muted">{s.detail}</span>
                    </span>
                    <span className="feed-meta">
                      <SourceTag source={s.source} />
                      <span className="feed-type">{EVENT_TYPES[s.type]}</span>
                    </span>
                    <time dateTime={s.date} className="feed-date">{formatShortDate(s.date)}<span className="muted">{relativeDay(s.date)}</span></time>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </>
  )
}

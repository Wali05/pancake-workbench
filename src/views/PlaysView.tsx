import { useMemo, useState } from 'react'
import type { JourneyTarget } from '../components/JourneyDrawer'
import { PageHeader } from '../components/ui'
import { accounts } from '../data'
import { plural } from '../format'
import { dryRun, plays } from '../plays'

export function PlaysView({ onOpen }: { onOpen: (target: JourneyTarget) => void }) {
  const [playId, setPlayId] = useState(plays[0]!.id)
  const [hasRun, setHasRun] = useState(false)
  const play = plays.find((p) => p.id === playId)!
  const results = useMemo(() => (hasRun ? dryRun(play) : null), [hasRun, play])
  const matches = results?.filter((r) => r.matched) ?? []
  const others = results?.filter((r) => !r.matched) ?? []

  return (
    <>
      <PageHeader title="Play dry run">
        Test a Play against the sample accounts and see exactly why each one matched. Nothing is sent and no records change.
      </PageHeader>

      <div className="plays-layout">
        <fieldset className="play-list">
          <legend>Choose a Play</legend>
          {plays.map((p) => (
            <label key={p.id} className="choice">
              <input
                type="radio"
                name="play"
                checked={p.id === playId}
                onChange={() => {
                  setPlayId(p.id)
                  setHasRun(false)
                }}
              />
              <span><strong>{p.name}</strong><span className="muted">{p.goal}</span></span>
            </label>
          ))}
        </fieldset>

        <div>
          <section className="panel padded" aria-labelledby="play-name">
            <h2 id="play-name">{play.name}</h2>
            <p className="muted">An account matches when all of these are true:</p>
            <ol className="conditions">
              {play.conditions.map((c) => <li key={c.label}>{c.label}</li>)}
            </ol>
            <button type="button" className="button primary" onClick={() => setHasRun(true)} aria-disabled={hasRun}>
              {hasRun ? 'Dry run complete' : 'Run dry run'}
            </button>
          </section>

          <div role="status" className="run-status">
            {results && (
              <p>
                <strong>{plural(matches.length, 'account')} matched</strong> out of {accounts.length} checked.{' '}
                <span className="muted">Dry run only, no actions taken.</span>
              </p>
            )}
          </div>

          {matches.map(({ account, checks }) => (
            <article key={account.id} className="panel padded match">
              <div className="match-head">
                <div>
                  <h3>{account.name}</h3>
                  <p className="muted">{account.stage} · Owner: {account.owner}</p>
                </div>
                <button
                  type="button"
                  className="button small"
                  aria-label={`View journey for ${account.name}`}
                  onClick={() => onOpen({ accountId: account.id, highlight: checks.flatMap((c) => c.evidence), highlightLabel: 'Matched this Play' })}
                >
                  View journey
                </button>
              </div>
              <h4>Why it matched</h4>
              <ul className="reasons">
                {checks.map((c) => <li key={c.reason}>{c.reason}</li>)}
              </ul>
              <h4>Suggested next action</h4>
              <p>{play.nextAction(account)}</p>
            </article>
          ))}

          {others.length > 0 && (
            <details className="panel others">
              <summary>{plural(others.length, 'account')} did not match</summary>
              <ul>
                {others.map(({ account, checks }) => (
                  <li key={account.id}>
                    <button
                      type="button"
                      className="link"
                      aria-label={`View journey for ${account.name}`}
                      onClick={() => onOpen({ accountId: account.id, highlight: checks.flatMap((c) => c.evidence), highlightLabel: 'Met a condition' })}
                    >
                      {account.name}
                    </button>
                    <span className="muted">
                      Met {checks.filter((c) => c.ok).length} of {checks.length}. {checks.filter((c) => !c.ok).map((c) => c.reason).join('. ')}.
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      </div>
    </>
  )
}

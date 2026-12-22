import { useMemo, useState } from 'react'
import { PageHeader } from '../components/ui'
import { accounts, contacts } from '../data'
import { agents, dataTypes, replay } from '../enrichment'
import { money, plural } from '../format'

const dollars = (cents: number) => money(cents / 100, true)

export function CostView() {
  const [active, setActive] = useState<ReadonlySet<string>>(() => new Set(agents.map((a) => a.id)))
  const { total, byType, byAgent } = useMemo(() => replay(active), [active])
  const savedCents = total.rebuyCents - total.paidCents
  const reuseRate = total.requests ? Math.round((total.reused / total.requests) * 100) : 0
  const widest = Math.max(1, ...[...byType.values()].map((t) => t.requests))

  const toggle = (id: string) =>
    setActive((current) => {
      const next = new Set(current)
      if (!next.delete(id)) next.add(id)
      return next
    })

  return (
    <>
      <PageHeader title="Pay for each piece of data once">
        The first agent to need a record buys it. Every agent after that reads it from the warehouse. Turn agents on or off to see the effect.
      </PageHeader>

      <dl className="stats" aria-live="polite">
        <div className="lead"><dt>Saved vs re-buying</dt><dd>{dollars(savedCents)}</dd><p className="muted">{dollars(total.paidCents)} paid instead of {dollars(total.rebuyCents)}</p></div>
        <div><dt>Lookups avoided</dt><dd>{total.reused}</dd><p className="muted">of {plural(total.requests, 'request')}</p></div>
        <div><dt>Fresh lookups</dt><dd>{total.fresh}</dd><p className="muted">each bought once</p></div>
        <div><dt>Warehouse hit rate</dt><dd>{reuseRate}%</dd><p className="muted">of requests reused</p></div>
      </dl>

      <div className="cost-layout">
        <fieldset className="agents">
          <legend>Agents reading the warehouse</legend>
          {agents.map((agent) => {
            const tally = byAgent.get(agent.id)!
            const on = active.has(agent.id)
            return (
              <label key={agent.id} className="choice">
                <input type="checkbox" checked={on} onChange={() => toggle(agent.id)} />
                <span>
                  <strong>{agent.name}</strong>
                  <span className="muted">{agent.covers}. {on ? `Bought ${tally.fresh}, reused ${tally.reused}.` : 'Off.'}</span>
                </span>
              </label>
            )
          })}
          <p className="muted hint">Agents run in the order shown, once each.</p>
        </fieldset>

        <section className="panel padded" aria-labelledby="by-type">
          <div className="chart-head">
            <h2 id="by-type">Requests by data type</h2>
            <div className="legend" aria-hidden="true">
              <span><i className="swatch fresh" />Fresh lookup</span>
              <span><i className="swatch reused" />Warehouse hit</span>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th scope="col">Data type</th>
                <th scope="col" className="bar-col"><span className="sr-only">Share of requests</span></th>
                <th scope="col" className="n">Fresh</th>
                <th scope="col" className="n">Hits</th>
                <th scope="col" className="n">Saved</th>
              </tr>
            </thead>
            <tbody>
              {dataTypes.map((type) => {
                const t = byType.get(type.id)!
                return (
                  <tr key={type.id}>
                    <th scope="row">{type.name}<span className="muted">{dollars(type.cents)} per {type.per}</span></th>
                    <td className="bar-col">
                      <div className="bar" aria-hidden="true" title={`${type.name}: ${t.fresh} fresh, ${t.reused} from the warehouse`}>
                        {t.fresh > 0 && <i className="fresh" style={{ width: `${(t.fresh / widest) * 100}%` }} />}
                        {t.reused > 0 && <i className="reused" style={{ width: `${(t.reused / widest) * 100}%` }} />}
                      </div>
                    </td>
                    <td className="n">{t.fresh}</td>
                    <td className="n">{t.reused}</td>
                    <td className="n">{dollars(t.rebuyCents - t.paidCents)}</td>
                  </tr>
                )
              })}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">Total</th>
                <td className="bar-col" />
                <td className="n">{total.fresh}</td>
                <td className="n">{total.reused}</td>
                <td className="n">{dollars(savedCents)}</td>
              </tr>
            </tfoot>
          </table>
          <p className="muted hint">Prices are sample values, not Pancake’s rates. Counts come from the {accounts.length} accounts and {contacts.length} contacts in this prototype.</p>
        </section>
      </div>
    </>
  )
}

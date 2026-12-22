import { accounts, contacts } from './data'
import type { Stage } from './data'

export interface DataType {
  id: string
  name: string
  per: 'account' | 'contact'
  /** Sample price per lookup in US cents. Integer, so totals add up exactly. */
  cents: number
}
export const dataTypes: DataType[] = [
  { id: 'research', name: 'Company research', per: 'account', cents: 60 },
  { id: 'contact', name: 'Contact details', per: 'contact', cents: 35 },
  { id: 'firmographics', name: 'Firmographics', per: 'account', cents: 12 },
  { id: 'news', name: 'Funding and hiring news', per: 'account', cents: 20 },
  { id: 'jobs', name: 'Job change checks', per: 'contact', cents: 15 },
]

export interface Agent {
  id: string
  name: string
  stages: Stage[]
  covers: string
  needs: string[]
}
/** Listed in run order: the first agent to need a record buys it, later ones reuse it. */
export const agents: Agent[] = [
  { id: 'tam', name: 'TAM mapper', stages: ['Customer', 'Closed lost', 'Opportunity', 'Trial', 'Prospect'], covers: 'All accounts', needs: ['firmographics', 'news'] },
  { id: 'leads', name: 'Lead researcher', stages: ['Opportunity', 'Trial', 'Prospect'], covers: 'Open pipeline', needs: ['research', 'contact', 'firmographics', 'news'] },
  { id: 'winback', name: 'Win-back scout', stages: ['Closed lost'], covers: 'Lost deals', needs: ['research', 'contact', 'jobs', 'news'] },
  { id: 'upsell', name: 'Upsell finder', stages: ['Customer'], covers: 'Customers', needs: ['research', 'contact', 'firmographics', 'news'] },
  { id: 'churn', name: 'Churn watcher', stages: ['Customer'], covers: 'Customers', needs: ['research', 'contact', 'jobs'] },
  { id: 'outbound', name: 'Outbound writer', stages: ['Closed lost', 'Opportunity', 'Trial', 'Prospect'], covers: 'Lost deals and open pipeline', needs: ['research', 'contact', 'news'] },
]

export interface Tally {
  requests: number
  fresh: number
  reused: number
  /** Cents if every request were bought. */
  rebuyCents: number
  /** Cents when only fresh lookups are bought. */
  paidCents: number
}
const empty = (): Tally => ({ requests: 0, fresh: 0, reused: 0, rebuyCents: 0, paidCents: 0 })

function add(tally: Tally, isFresh: boolean, cents: number) {
  tally.requests += 1
  tally.rebuyCents += cents
  if (isFresh) {
    tally.fresh += 1
    tally.paidCents += cents
  } else {
    tally.reused += 1
  }
}

/** Replays one pass of each active agent over the sample accounts and contacts. */
export function replay(activeIds: ReadonlySet<string>) {
  const warehouse = new Set<string>()
  const total = empty()
  const byType = new Map(dataTypes.map((t) => [t.id, empty()]))
  const byAgent = new Map(agents.map((a) => [a.id, empty()]))

  for (const agent of agents) {
    if (!activeIds.has(agent.id)) continue
    const accountIds = new Set(accounts.filter((a) => agent.stages.includes(a.stage)).map((a) => a.id))
    for (const type of dataTypes) {
      if (!agent.needs.includes(type.id)) continue
      const subjects = type.per === 'account' ? [...accountIds] : contacts.filter((c) => accountIds.has(c.accountId)).map((c) => c.id)
      for (const subject of subjects) {
        const key = `${type.id}:${subject}`
        const isFresh = !warehouse.has(key)
        warehouse.add(key)
        for (const tally of [total, byType.get(type.id)!, byAgent.get(agent.id)!]) add(tally, isFresh, type.cents)
      }
    }
  }
  return { total, byType, byAgent }
}

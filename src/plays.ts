import { accounts, contacts, events, getAccount, percentDrop, trend } from './data'
import type { Account, EventType, GtmEvent } from './data'
import { daysAgo, formatDate, money, relativeDay } from './format'

export interface Check {
  ok: boolean
  reason: string
  /** Events that support the reason; highlighted in the journey. */
  evidence: string[]
}
interface Condition {
  label: string
  check: (account: Account) => Check
}
export interface Play {
  id: string
  name: string
  goal: string
  conditions: Condition[]
  nextAction: (account: Account) => string
}
export interface PlayResult {
  account: Account
  checks: Check[]
  matched: boolean
}

const pass = (reason: string, ...evidence: GtmEvent[]): Check => ({ ok: true, reason, evidence: evidence.map((e) => e.id) })
const fail = (reason: string): Check => ({ ok: false, reason, evidence: [] })

const latest = (accountId: string, type: EventType, withinDays = Infinity) =>
  events.findLast((e) => e.accountId === accountId && e.type === type && daysAgo(e.date) <= withinDays)

const findChampion = (accountId: string) => contacts.find((c) => c.accountId === accountId && c.championAt)

const isCustomer: Condition = {
  label: 'The account is a paying customer',
  check: (a) =>
    a.stage === 'Customer'
      ? pass(`Paying ${money(a.mrr)} per month on ${a.plan}`)
      : fail(`Not a paying customer (${a.stage.toLowerCase()})`),
}

export const plays: Play[] = [
  {
    id: 'upsell-usage-doubled',
    name: 'Upsell: usage doubled',
    goal: 'Find customers who are outgrowing their plan while billing is healthy.',
    conditions: [
      isCustomer,
      {
        label: 'Weekly workflow runs over the last two weeks are at least 2× the four weeks before',
        check: (a) => {
          const t = trend(a.runs)
          if (!t) return fail('No product usage on record')
          const text = `Workflow runs are at ${t.ratio.toFixed(1)}× the earlier average (${Math.round(t.before).toLocaleString('en-US')} to ${Math.round(t.recent).toLocaleString('en-US')} per week)`
          if (t.ratio < 2) return fail(text)
          const event = latest(a.id, 'usage_up')
          return event ? pass(text, event) : pass(text)
        },
      },
      {
        label: 'No failed payment in the last 30 days',
        check: (a) => {
          const failed = latest(a.id, 'payment_failed', 30)
          return failed ? fail(`Payment failed on ${formatDate(failed.date)}`) : pass('No failed payments in the last 30 days')
        },
      },
    ],
    nextAction: (a) => {
      const limit = latest(a.id, 'limit', 30)
      return limit
        ? `${a.owner} offers a larger plan. Lead with the seat limit reached on ${formatDate(limit.date)}.`
        : `${a.owner} books a capacity review and brings the usage trend to the call.`
    },
  },
  {
    id: 'churn-logins-dropping',
    name: 'Churn risk: logins dropping',
    goal: 'Catch customers going quiet while there is still time before renewal.',
    conditions: [
      isCustomer,
      {
        label: 'Weekly logins over the last two weeks are down 40% or more on the four weeks before',
        check: (a) => {
          const t = trend(a.logins)
          if (!t) return fail('No login activity on record')
          const range = `(${Math.round(t.before)} to ${Math.round(t.recent)} per week)`
          if (t.ratio >= 1) return fail(`Logins are up ${Math.round((t.ratio - 1) * 100)}% ${range}`)
          const text = `Logins are down ${percentDrop(t)}% ${range}`
          if (t.ratio > 0.6) return fail(text)
          const event = latest(a.id, 'logins_down')
          return event ? pass(text, event) : pass(text)
        },
      },
      {
        label: 'Renewal is due within 120 days',
        check: (a) => {
          if (!a.renewal) return fail('No renewal date')
          const days = -daysAgo(a.renewal)
          const text = `Renews ${formatDate(a.renewal)}, in ${days} days`
          return days >= 0 && days <= 120 ? pass(text) : fail(text)
        },
      },
    ],
    nextAction: (a) => {
      const departure = events.find((e) => e.fromAccountId === a.id)
      const current = contacts.find((c) => c.accountId === a.id)
      const contact = current?.name ?? 'the main contact'
      return departure
        ? `${a.owner} calls ${contact} this week. The original champion has left, so re-establish the sponsor first.`
        : `${a.owner} calls ${contact} this week to find out what changed.`
    },
  },
  {
    id: 'champion-lost-deal-pricing',
    name: 'Champion joined a lost deal, then visited pricing',
    goal: 'Reopen lost deals that just hired someone who already bought from you.',
    conditions: [
      {
        label: 'A deal with the account was lost in the last 12 months',
        check: (a) => {
          const lost = a.stage === 'Closed lost' ? latest(a.id, 'deal_lost', 365) : undefined
          return lost ? pass(`${lost.title}, on ${formatDate(lost.date)}`, lost) : fail('No lost deal in the last 12 months')
        },
      },
      {
        label: 'A past champion joined the account in the last 60 days',
        check: (a) => {
          const champion = findChampion(a.id)
          const move = latest(a.id, 'job_change', 60)
          return champion?.championAt && move?.contactId === champion.id
            ? pass(`${champion.name}, your champion at ${getAccount(champion.championAt).name}, joined on ${formatDate(move.date)}`, move)
            : fail('No past champion has joined')
        },
      },
      {
        label: 'Someone there visited the pricing page after the champion joined',
        check: (a) => {
          const move = latest(a.id, 'job_change', 60)
          const visit = latest(a.id, 'pricing_visit', 60)
          if (!visit) return fail('No pricing page visit in the last 60 days')
          if (!move) return fail(`Pricing page visit on ${formatDate(visit.date)}, but no champion to follow`)
          return visit.date >= move.date
            ? pass(`Pricing page visit on ${formatDate(visit.date)}, ${daysAgo(move.date) - daysAgo(visit.date)} days after joining`, visit)
            : fail('Pricing page visit was before the champion joined')
        },
      },
    ],
    nextAction: (a) => {
      const champion = findChampion(a.id)
      const from = champion?.championAt ? getAccount(champion.championAt).name : 'their last company'
      return `${a.owner} writes to ${champion?.name ?? 'the champion'} personally, refers to the rollout at ${from}, and offers to reopen the deal.`
    },
  },
  {
    id: 'new-funding-round',
    name: 'New funding round',
    goal: 'Reach companies with fresh budget that are not customers yet.',
    conditions: [
      {
        label: 'A funding round was announced in the last 45 days',
        check: (a) => {
          const round = latest(a.id, 'funding')
          if (!round) return fail('No funding round on record')
          return daysAgo(round.date) <= 45
            ? pass(`${round.title}, ${relativeDay(round.date).toLowerCase()}`, round)
            : fail(`Last round was ${relativeDay(round.date)}`)
        },
      },
      {
        label: 'The account is not a customer yet',
        check: (a) => (a.stage === 'Customer' ? fail(`Already a customer on ${a.plan}`) : pass(`Current stage: ${a.stage.toLowerCase()}`)),
      },
      {
        label: 'The company has 50 to 1,000 employees',
        check: (a) =>
          a.employees >= 50 && a.employees <= 1000 ? pass(`${a.employees} employees`) : fail(`${a.employees} employees, outside the range`),
      },
    ],
    nextAction: (a) => {
      const contact = contacts.find((c) => c.accountId === a.id)?.name ?? 'the main contact'
      if (a.stage === 'Opportunity') return `${a.owner} updates the open deal and asks ${contact} whether the round changes scope or timing.`
      if (a.stage === 'Trial') return `${a.owner} offers ${contact} a working session before the trial ends.`
      return `${a.owner} sends ${contact} a short intro that ties the round to their open roles.`
    },
  },
]

export function dryRun(play: Play): PlayResult[] {
  return accounts.map((account) => {
    const checks = play.conditions.map((c) => c.check(account))
    return { account, checks, matched: checks.every((c) => c.ok) }
  })
}

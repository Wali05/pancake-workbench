// All companies, people and numbers in this file are fictional sample data.

/** The sample data is frozen at this date so time filters and Plays stay reproducible. */
export const AS_OF = '2026-12-22'

export type SignalSource = 'CRM' | 'Product' | 'Billing' | 'Market'
/** Engagement touchpoints appear in journeys but are not signals on their own. */
export type Source = SignalSource | 'Engagement'
export const SIGNAL_SOURCES: SignalSource[] = ['CRM', 'Product', 'Billing', 'Market']

export const EVENT_TYPES = {
  deal_lost: 'Deal lost',
  stage_change: 'Stage change',
  renewal: 'Renewal',
  support: 'Support case',
  usage_up: 'Usage up',
  logins_down: 'Logins down',
  limit: 'Limit reached',
  pricing_visit: 'Pricing page visit',
  trial: 'Trial started',
  payment_failed: 'Payment failed',
  invoice_paid: 'Invoice paid',
  plan_change: 'Plan change',
  overage: 'Overage',
  funding: 'Funding round',
  hiring: 'Hiring',
  job_change: 'Job change',
  expansion: 'Company news',
  ad: 'Ad seen',
  event: 'Event attended',
  post_like: 'Post liked',
  email: 'Email',
  call: 'Call',
} as const
export type EventType = keyof typeof EVENT_TYPES

export type Stage = 'Customer' | 'Closed lost' | 'Opportunity' | 'Trial' | 'Prospect'

export interface Account {
  id: string
  name: string
  domain: string
  industry: string
  employees: number
  stage: Stage
  plan: string | null
  mrr: number
  owner: string
  renewal: string | null
  /** Six weekly totals, oldest first. */
  runs?: number[]
  logins?: number[]
}

export interface Contact {
  id: string
  name: string
  title: string
  accountId: string
  /** Set when this person championed us at an earlier company. */
  championAt?: string
}

export interface GtmEvent {
  id: string
  date: string
  accountId: string
  source: Source
  type: EventType
  title: string
  detail: string
  contactId?: string
  /** Job changes only: where the person came from. */
  fromAccountId?: string
}

export const accounts: Account[] = [
  { id: 'northlane', name: 'Northlane Freight', domain: 'northlane.example', industry: 'Logistics', employees: 340, stage: 'Customer', plan: 'Growth', mrr: 1900, owner: 'Dana Whitfield', renewal: '2027-06-30', runs: [410, 420, 405, 425, 930, 1010], logins: [52, 55, 50, 55, 78, 84] },
  { id: 'tessera', name: 'Tessera Health', domain: 'tessera.example', industry: 'Healthcare software', employees: 610, stage: 'Customer', plan: 'Scale', mrr: 4800, owner: 'Luis Ortega', renewal: '2027-04-15', runs: [1200, 1240, 1180, 1260, 2480, 2640], logins: [140, 138, 145, 141, 166, 172] },
  { id: 'brindle', name: 'Brindle & Co', domain: 'brindle.example', industry: 'Retail', employees: 85, stage: 'Customer', plan: 'Starter', mrr: 490, owner: 'Hana Sato', renewal: '2027-02-10', runs: [180, 176, 170, 174, 96, 82], logins: [38, 36, 40, 38, 18, 14] },
  { id: 'quillmark', name: 'Quillmark', domain: 'quillmark.example', industry: 'Publishing', employees: 210, stage: 'Customer', plan: 'Growth', mrr: 1900, owner: 'Dana Whitfield', renewal: '2027-03-01', runs: [520, 505, 512, 498, 350, 310], logins: [64, 60, 62, 66, 34, 28] },
  { id: 'fernway', name: 'Fernway Foods', domain: 'fernway.example', industry: 'Food distribution', employees: 430, stage: 'Customer', plan: 'Growth', mrr: 1900, owner: 'Hana Sato', renewal: '2027-03-31', runs: [610, 600, 622, 615, 600, 590], logins: [44, 46, 45, 45, 36, 34] },
  { id: 'harborstone', name: 'Harborstone Analytics', domain: 'harborstone.example', industry: 'Data services', employees: 180, stage: 'Closed lost', plan: null, mrr: 0, owner: 'Luis Ortega', renewal: null },
  { id: 'oakfen', name: 'Oakfen Robotics', domain: 'oakfen.example', industry: 'Industrial automation', employees: 290, stage: 'Closed lost', plan: null, mrr: 0, owner: 'Dana Whitfield', renewal: null },
  { id: 'palisade', name: 'Palisade Grid', domain: 'palisadegrid.example', industry: 'Energy', employees: 520, stage: 'Closed lost', plan: null, mrr: 0, owner: 'Hana Sato', renewal: null },
  { id: 'marrow', name: 'Marrow & Pine', domain: 'marrowpine.example', industry: 'Furniture', employees: 140, stage: 'Closed lost', plan: null, mrr: 0, owner: 'Luis Ortega', renewal: null },
  { id: 'lumenary', name: 'Lumenary Labs', domain: 'lumenary.example', industry: 'Biotech tools', employees: 120, stage: 'Opportunity', plan: null, mrr: 0, owner: 'Luis Ortega', renewal: null },
  { id: 'cobalt', name: 'Cobalt Orchard', domain: 'cobaltorchard.example', industry: 'Agritech', employees: 62, stage: 'Trial', plan: 'Trial', mrr: 0, owner: 'Hana Sato', renewal: null, runs: [0, 0, 0, 40, 120, 210], logins: [0, 0, 0, 6, 14, 22] },
  { id: 'sundial', name: 'Sundial Payments', domain: 'sundialpay.example', industry: 'Fintech', employees: 95, stage: 'Prospect', plan: null, mrr: 0, owner: 'Dana Whitfield', renewal: null },
]

export const contacts: Contact[] = [
  { id: 'c-ines', name: 'Ines Halvorsen', title: 'VP Operations', accountId: 'northlane' },
  { id: 'c-marcus', name: 'Marcus Bell', title: 'RevOps Manager', accountId: 'northlane' },
  { id: 'c-mei', name: 'Mei Lindqvist', title: 'Director of Growth', accountId: 'tessera' },
  { id: 'c-tomas', name: 'Tomas Adeyemi', title: 'Sales Systems Lead', accountId: 'tessera' },
  { id: 'c-greta', name: 'Greta Oyelaran', title: 'Head of Ecommerce', accountId: 'brindle' },
  { id: 'c-pavel', name: 'Pavel Dunmore', title: 'COO', accountId: 'quillmark' },
  { id: 'c-owen', name: 'Owen Castellan', title: 'VP Sales', accountId: 'fernway' },
  { id: 'c-priya', name: 'Priya Venkat', title: 'Head of RevOps', accountId: 'harborstone', championAt: 'fernway' },
  { id: 'c-simon', name: 'Simon Achterberg', title: 'CFO', accountId: 'harborstone' },
  { id: 'c-jonah', name: 'Jonah Whitlock', title: 'VP Revenue', accountId: 'oakfen', championAt: 'quillmark' },
  { id: 'c-ada', name: 'Ada Ferreira', title: 'Head of Sales', accountId: 'oakfen' },
  { id: 'c-ruth', name: 'Ruth Calloway', title: 'Commercial Director', accountId: 'palisade' },
  { id: 'c-sofia', name: 'Sofia Marchetti', title: 'Marketing Director', accountId: 'marrow', championAt: 'brindle' },
  { id: 'c-elias', name: 'Elias Thorne', title: 'Founder', accountId: 'marrow' },
  { id: 'c-noor', name: 'Noor Haddad', title: 'Chief Commercial Officer', accountId: 'lumenary' },
  { id: 'c-ben', name: 'Ben Okonjo', title: 'Growth Lead', accountId: 'cobalt' },
  { id: 'c-lena', name: 'Lena Brandt', title: 'Head of Growth', accountId: 'sundial' },
]

const accountIndex = new Map(accounts.map((a) => [a.id, a]))
const contactIndex = new Map(contacts.map((c) => [c.id, c]))

export function getAccount(id: string): Account {
  const account = accountIndex.get(id)
  if (!account) throw new Error(`Unknown account: ${id}`)
  return account
}
export const getContact = (id: string | undefined) => (id ? contactIndex.get(id) : undefined)

export interface Trend {
  before: number
  recent: number
  /** recent / before */
  ratio: number
}
const mean = (xs: number[]) => xs.reduce((sum, x) => sum + x, 0) / xs.length

/** Average of the last two weeks against the four weeks before them. */
export function trend(weekly: number[] | undefined): Trend | null {
  if (!weekly || weekly.length < 6) return null
  const before = mean(weekly.slice(-6, -2))
  const recent = mean(weekly.slice(-2))
  return before > 0 ? { before, recent, ratio: recent / before } : null
}

const num = (n: number) => Math.round(n).toLocaleString('en-US')
export const percentDrop = (t: Trend) => Math.round((1 - t.ratio) * 100)

function runsDetail(id: string) {
  const t = trend(getAccount(id).runs)!
  return `Weekly workflow runs averaged ${num(t.recent)} over the last two weeks, up from ${num(t.before)}.`
}
function loginsTitle(id: string) {
  return `Logins down ${percentDrop(trend(getAccount(id).logins)!)}%`
}
function loginsDetail(id: string) {
  const t = trend(getAccount(id).logins)!
  return `Weekly logins averaged ${num(t.recent)} over the last two weeks, down from ${num(t.before)}.`
}

type Row = [date: string, accountId: string, source: Source, type: EventType, title: string, detail: string, contactId?: string, fromAccountId?: string]

const rows: Row[] = [
  // Northlane Freight
  ['2026-01-20', 'northlane', 'Engagement', 'ad', 'Saw LinkedIn ad “One view of every account”', 'Clicked through to the product tour.', 'c-marcus'],
  ['2026-02-11', 'northlane', 'Engagement', 'event', 'Attended RevOps Roundtable, Chicago', 'Badge scanned at the booth; asked about CRM sync.', 'c-ines'],
  ['2026-06-30', 'northlane', 'CRM', 'stage_change', 'Closed won on Growth', 'Annual contract signed at $1,900 per month.', 'c-ines'],
  ['2026-12-16', 'northlane', 'Billing', 'overage', 'First overage charge: $240', 'Usage passed the Growth allowance for the first time.'],
  ['2026-12-19', 'northlane', 'Product', 'limit', 'Reached 100% of included seats', 'All 25 seats assigned; two invites are pending.', 'c-marcus'],
  ['2026-12-21', 'northlane', 'Product', 'usage_up', 'Workflow runs more than doubled', runsDetail('northlane')],
  // Tessera Health
  ['2026-02-03', 'tessera', 'Engagement', 'post_like', 'Liked a post on account scoring', 'LinkedIn post by Luis Ortega.', 'c-mei'],
  ['2026-04-15', 'tessera', 'CRM', 'stage_change', 'Closed won on Scale', 'Annual contract signed at $4,800 per month.', 'c-mei'],
  ['2026-11-12', 'tessera', 'Market', 'hiring', 'Hiring four account executives', 'New listings across the US and Canada.'],
  ['2026-12-03', 'tessera', 'Market', 'funding', 'Raised a $42M Series C', 'Announcement mentions expanding the sales team.'],
  ['2026-12-10', 'tessera', 'Engagement', 'email', 'Replied about API limits', '“We will need more headroom before the January launch.”', 'c-tomas'],
  ['2026-12-15', 'tessera', 'Billing', 'invoice_paid', 'December invoice paid: $4,800', 'Paid on the day it was issued.'],
  ['2026-12-20', 'tessera', 'Product', 'usage_up', 'Workflow runs more than doubled', runsDetail('tessera')],
  // Brindle & Co
  ['2025-11-18', 'brindle', 'Engagement', 'event', 'Attended Retail Ops Day', 'Saw the live demo and booked a follow-up.', 'c-sofia'],
  ['2026-02-10', 'brindle', 'CRM', 'stage_change', 'Closed won on Starter', 'Sofia Marchetti led the evaluation.', 'c-sofia'],
  ['2026-10-29', 'brindle', 'CRM', 'support', 'Import case open for nine days', 'Product catalogue import failing on large files.', 'c-greta'],
  ['2026-12-11', 'brindle', 'Billing', 'plan_change', 'Two seats removed', 'Reduced from 8 to 6 seats from the billing page.', 'c-greta'],
  ['2026-12-18', 'brindle', 'Product', 'logins_down', loginsTitle('brindle'), loginsDetail('brindle')],
  // Quillmark
  ['2025-12-09', 'quillmark', 'Engagement', 'post_like', 'Liked a post on pipeline hygiene', 'First recorded touch with Quillmark.', 'c-jonah'],
  ['2026-03-01', 'quillmark', 'CRM', 'stage_change', 'Closed won on Growth', 'Jonah Whitlock sponsored the purchase.', 'c-jonah'],
  ['2026-09-17', 'quillmark', 'Engagement', 'call', 'Quarterly review call', 'Jonah asked for a forecast dashboard.', 'c-jonah'],
  ['2026-12-04', 'quillmark', 'Billing', 'payment_failed', 'Card payment failed: $1,900', 'Card expired. One retry is scheduled.'],
  ['2026-12-08', 'quillmark', 'CRM', 'renewal', 'Renewal opened for 1 March', 'No meeting booked with the new sponsor yet.', 'c-pavel'],
  ['2026-12-20', 'quillmark', 'Product', 'logins_down', loginsTitle('quillmark'), loginsDetail('quillmark')],
  // Fernway Foods
  ['2025-10-14', 'fernway', 'Engagement', 'ad', 'Saw search ad “GTM data warehouse”', 'Landed on the integrations page.', 'c-priya'],
  ['2025-11-05', 'fernway', 'Engagement', 'event', 'Attended Data to Revenue webinar', 'Stayed for the full session and asked two questions.', 'c-priya'],
  ['2026-03-31', 'fernway', 'CRM', 'stage_change', 'Closed won on Growth', 'Priya Venkat ran the evaluation and rollout.', 'c-priya'],
  ['2026-12-07', 'fernway', 'Billing', 'invoice_paid', 'December invoice paid: $1,900', 'Paid six days after issue.'],
  ['2026-12-15', 'fernway', 'Product', 'logins_down', loginsTitle('fernway'), loginsDetail('fernway')],
  // Harborstone Analytics
  ['2026-03-12', 'harborstone', 'Engagement', 'email', 'Replied to outbound email', 'Asked for pricing for 15 seats.', 'c-simon'],
  ['2026-06-18', 'harborstone', 'CRM', 'deal_lost', 'Deal lost: $28,800 per year', 'Reason logged: no internal owner for the rollout.', 'c-simon'],
  ['2026-12-01', 'harborstone', 'Market', 'job_change', 'Priya Venkat joined as Head of RevOps', 'Previously championed the purchase at Fernway Foods.', 'c-priya', 'fernway'],
  ['2026-12-13', 'harborstone', 'Engagement', 'post_like', 'Liked a customer story post', 'Company post about warehouse rollouts.', 'c-priya'],
  ['2026-12-17', 'harborstone', 'Product', 'pricing_visit', 'Visited the pricing page twice', 'Two sessions, six minutes in total.', 'c-priya'],
  // Oakfen Robotics
  ['2026-02-24', 'oakfen', 'Engagement', 'event', 'Attended Factory Systems Expo', 'Met Dana Whitfield at the booth.', 'c-ada'],
  ['2026-05-07', 'oakfen', 'CRM', 'deal_lost', 'Deal lost: $22,800 per year', 'Reason logged: chose to stay on spreadsheets.', 'c-ada'],
  ['2026-11-16', 'oakfen', 'Market', 'job_change', 'Jonah Whitlock joined as VP Revenue', 'Previously sponsored the purchase at Quillmark.', 'c-jonah', 'quillmark'],
  ['2026-12-09', 'oakfen', 'Product', 'pricing_visit', 'Visited the pricing page', 'One session, four minutes, from the Oakfen network.', 'c-jonah'],
  // Palisade Grid
  ['2026-04-22', 'palisade', 'Engagement', 'ad', 'Saw LinkedIn ad “Stop buying data twice”', 'Viewed, did not click.', 'c-ruth'],
  ['2026-07-29', 'palisade', 'CRM', 'deal_lost', 'Deal lost: $57,600 per year', 'Reason logged: budget moved to next fiscal year.', 'c-ruth'],
  ['2026-10-02', 'palisade', 'Market', 'funding', 'Raised a $60M Series D', 'Funds earmarked for grid software.'],
  ['2026-12-14', 'palisade', 'Product', 'pricing_visit', 'Visited the pricing page', 'One session, two minutes.', 'c-ruth'],
  // Marrow & Pine
  ['2026-08-20', 'marrow', 'CRM', 'deal_lost', 'Deal lost: $5,880 per year', 'Reason logged: timing.', 'c-elias'],
  ['2026-12-08', 'marrow', 'Market', 'job_change', 'Sofia Marchetti joined as Marketing Director', 'Previously led the evaluation at Brindle & Co.', 'c-sofia', 'brindle'],
  // Lumenary Labs
  ['2026-10-08', 'lumenary', 'Engagement', 'event', 'Attended Life Science GTM Summit', 'Sat in on the data warehouse talk.', 'c-noor'],
  ['2026-11-19', 'lumenary', 'CRM', 'stage_change', 'Moved to Evaluation', 'Security questionnaire returned.', 'c-noor'],
  ['2026-12-09', 'lumenary', 'Market', 'funding', 'Raised a $25M Series B', 'Plans to double the commercial team in 2027.'],
  ['2026-12-18', 'lumenary', 'Product', 'pricing_visit', 'Visited the pricing page', 'Compared Growth and Scale.', 'c-noor'],
  // Cobalt Orchard
  ['2026-11-22', 'cobalt', 'Engagement', 'ad', 'Saw search ad “unify CRM and product data”', 'Clicked through and signed up a week later.', 'c-ben'],
  ['2026-12-01', 'cobalt', 'Product', 'trial', 'Started a 30-day trial', 'Connected a CRM on the first day.', 'c-ben'],
  ['2026-12-12', 'cobalt', 'Market', 'funding', 'Raised a $9M seed extension', 'Led by existing investors.'],
  ['2026-12-17', 'cobalt', 'Billing', 'plan_change', 'Added a card during trial', 'No plan selected yet.', 'c-ben'],
  // Sundial Payments
  ['2026-11-04', 'sundial', 'Engagement', 'post_like', 'Liked a post on usage-based pricing', 'LinkedIn post by Dana Whitfield.', 'c-lena'],
  ['2026-11-18', 'sundial', 'Market', 'funding', 'Raised an $18M Series A', 'First institutional round.'],
  ['2026-12-05', 'sundial', 'Market', 'hiring', 'Hiring its first RevOps lead', 'Listing asks for warehouse experience.'],
]

export const events: GtmEvent[] = rows
  .map(([date, accountId, source, type, title, detail, contactId, fromAccountId], i) => ({
    id: `evt_${String(i + 1).padStart(3, '0')}`,
    date, accountId, source, type, title, detail, contactId, fromAccountId,
  }))
  .sort((a, b) => a.date.localeCompare(b.date))

export type Signal = GtmEvent & { source: SignalSource }
export const signals: Signal[] = events
  .filter((e): e is Signal => e.source !== 'Engagement')
  .reverse()

export interface JourneyItem {
  event: GtmEvent
  title: string
  /** Context when the touchpoint happened at another company. */
  note?: string
}

/**
 * Everything that happened at an account, plus what its current people did at
 * earlier companies, plus departures to other accounts. Oldest first.
 */
export function journeyFor(accountId: string): JourneyItem[] {
  return events.flatMap((event): JourneyItem[] => {
    if (event.accountId === accountId) return [{ event, title: event.title }]
    const person = getContact(event.contactId)
    if (!person) return []
    if (event.fromAccountId === accountId) {
      return [{ event, title: `${person.name} left for ${getAccount(event.accountId).name}`, note: 'Champion moved on' }]
    }
    if (person.accountId === accountId) {
      return [{ event, title: event.title, note: `${person.name}, while at ${getAccount(event.accountId).name}` }]
    }
    return []
  })
}

import { AS_OF } from './data'

const DAY = 86_400_000
const parse = (iso: string) => Date.parse(`${iso}T00:00:00Z`)

/** Whole days from `iso` to the sample date. Negative means in the future. */
export const daysAgo = (iso: string) => Math.round((parse(AS_OF) - parse(iso)) / DAY)

const long = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const short = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', timeZone: 'UTC' })
export const formatDate = (iso: string) => long.format(parse(iso))
export const formatShortDate = (iso: string) => short.format(parse(iso))

export function relativeDay(iso: string) {
  const d = daysAgo(iso)
  if (d === 0) return 'Today'
  if (d === 1) return 'Yesterday'
  return `${d} days ago`
}

export const money = (n: number, cents = false) =>
  n.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  })

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

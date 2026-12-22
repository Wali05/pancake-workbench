import { accounts, AS_OF, contacts, getAccount, getContact, journeyFor, signals, SIGNAL_SOURCES } from './data'
import { daysAgo } from './format'
import { dryRun, plays } from './plays'

export const MCP_ENDPOINT = 'https://app.pancake.ai/api/mcp'

export interface ToolCall {
  tool: string
  label: string
  documented: boolean
  description: string
  /** One argument the user can change, if the call takes any. */
  argument?: { name: string; label: string; options: { value: string; label: string }[] }
  buildArguments: (value: string) => Record<string, unknown>
  respond: (value: string) => { text: string; data: Record<string, unknown> }
}

const SIGNAL_LIMIT = 3
const SIGNAL_DAYS = 90

export const toolCalls: ToolCall[] = [
  {
    tool: 'workspace_get',
    label: 'Get workspace',
    documented: true,
    description: 'Reads basic information about the connected workspace.',
    buildArguments: () => ({}),
    respond: () => ({
      text: `Sample workspace with ${accounts.length} accounts and ${contacts.length} contacts.`,
      data: {
        workspace: {
          name: 'Sample workspace',
          as_of: AS_OF,
          accounts: accounts.length,
          contacts: contacts.length,
          signals: signals.length,
          sources: SIGNAL_SOURCES.map((s) => s.toLowerCase()),
        },
      },
    }),
  },
  {
    tool: 'signals_query',
    label: 'Query signals',
    documented: false,
    description: `Lists the ${SIGNAL_LIMIT} most recent signals from one source over the last ${SIGNAL_DAYS} days.`,
    argument: { name: 'source', label: 'Source', options: SIGNAL_SOURCES.map((s) => ({ value: s.toLowerCase(), label: s })) },
    buildArguments: (source) => ({ source, since_days: SIGNAL_DAYS, limit: SIGNAL_LIMIT }),
    respond: (source) => {
      const found = signals.filter((s) => s.source.toLowerCase() === source && daysAgo(s.date) <= SIGNAL_DAYS)
      const page = found.slice(0, SIGNAL_LIMIT)
      return {
        text: `Showing ${page.length} of ${found.length} signals.`,
        data: {
          total: found.length,
          signals: page.map((s) => ({ id: s.id, date: s.date, type: s.type, account: getAccount(s.accountId).name, title: s.title })),
        },
      }
    },
  },
  {
    tool: 'plays_dry_run',
    label: 'Dry-run a Play',
    documented: false,
    description: 'Evaluates a Play and returns the matches without taking any action.',
    argument: { name: 'play_id', label: 'Play', options: plays.map((p) => ({ value: p.id, label: p.name })) },
    buildArguments: (playId) => ({ play_id: playId, dry_run: true }),
    respond: (playId) => {
      const play = plays.find((p) => p.id === playId) ?? plays[0]!
      const matches = dryRun(play).filter((r) => r.matched)
      return {
        text: `${matches.length} of ${accounts.length} accounts matched. No actions were taken.`,
        data: {
          play_id: play.id,
          dry_run: true,
          accounts_checked: accounts.length,
          matches: matches.map((m) => ({
            account: m.account.name,
            reasons: m.checks.map((c) => c.reason),
            suggested_action: play.nextAction(m.account),
          })),
        },
      }
    },
  },
  {
    tool: 'accounts_journey',
    label: 'Read an account journey',
    documented: false,
    description: 'Returns the touchpoints for one account in date order, including its people at earlier companies.',
    argument: { name: 'account_id', label: 'Account', options: accounts.map((a) => ({ value: a.id, label: a.name })) },
    buildArguments: (accountId) => ({ account_id: accountId }),
    respond: (accountId) => {
      const journey = journeyFor(accountId)
      return {
        text: `${journey.length} touchpoints for ${getAccount(accountId).name}.`,
        data: {
          account: getAccount(accountId).name,
          touchpoints: journey.map(({ event, title }) => ({
            date: event.date,
            source: event.source.toLowerCase(),
            type: event.type,
            title,
            person: getContact(event.contactId)?.name ?? null,
            at_account: getAccount(event.accountId).name,
          })),
        },
      }
    },
  },
]

export function buildRequest(call: ToolCall, value: string) {
  return {
    jsonrpc: '2.0',
    id: 1,
    method: 'tools/call',
    params: { name: call.tool, arguments: call.buildArguments(value) },
  }
}

export function buildResponse(call: ToolCall, value: string) {
  const { text, data } = call.respond(value)
  return {
    jsonrpc: '2.0',
    id: 1,
    result: { content: [{ type: 'text', text }], structuredContent: data, isError: false },
  }
}

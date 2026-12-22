import { useState } from 'react'
import { CopyButton, JsonPanel, PageHeader } from '../components/ui'
import { buildRequest, buildResponse, MCP_ENDPOINT, toolCalls } from '../mcp'

export function McpView() {
  const [tool, setTool] = useState(toolCalls[0]!.tool)
  const [values, setValues] = useState<Record<string, string>>({})
  const call = toolCalls.find((t) => t.tool === tool)!
  const value = values[tool] ?? call.argument?.options[0]?.value ?? ''

  return (
    <>
      <PageHeader title="Remote MCP inspector">
        See what an agent sends to Pancake and the kind of answer it gets back. This page makes no network calls.
      </PageHeader>

      <section className="panel padded endpoint" aria-label="Endpoint">
        <div className="endpoint-row">
          <code>{MCP_ENDPOINT}</code>
          <CopyButton text={MCP_ENDPOINT} label="Copy endpoint URL" />
        </div>
        <p className="muted">Streamable HTTP. Clients sign in with OAuth and PKCE.</p>
      </section>

      <fieldset className="tools">
        <legend>Tool call</legend>
        {toolCalls.map((t) => (
          <label key={t.tool} className="choice">
            <input type="radio" name="tool" checked={t.tool === tool} onChange={() => setTool(t.tool)} />
            <span>
              <strong>{t.label}</strong>
              <code>{t.tool}</code>
              <span className={t.documented ? 'doc-state documented' : 'doc-state'}>{t.documented ? 'Documented' : 'Illustrative name'}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <div className="tool-detail">
        <div>
          <p>{call.description}</p>
          <p className="muted">
            {call.documented
              ? 'This tool is documented as read-only. The response fields shown are sample data, not the documented schema.'
              : 'This tool name and its fields are made up for this prototype. Check Pancake’s docs for the real tools.'}
          </p>
        </div>
        {call.argument && (
          <label className="field">
            <span>{call.argument.label}</span>
            <select value={value} onChange={(e) => setValues((v) => ({ ...v, [tool]: e.target.value }))}>
              {call.argument.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </label>
        )}
      </div>

      <div className="json-grid">
        <JsonPanel title="Request" value={buildRequest(call, value)} />
        <JsonPanel title="Sample response" value={buildResponse(call, value)} />
      </div>
    </>
  )
}

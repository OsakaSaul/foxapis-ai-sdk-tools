// foxapis-ai-sdk-tools: FoxAPIs as tools for the Vercel AI SDK (v5: tool() with inputSchema). Three tools: enrich a person, find a work email, search the UK company register.
// Each tool calls https://api.foxapis.com with your key (Authorization: Bearer). Credits are the same balance as the REST API and MCP; the price of every call is on https://foxapis.com/pricing.
//   import { generateText } from 'ai';
//   import { foxapisTools } from 'foxapis-ai-sdk-tools';
//   const { text } = await generateText({ model, tools: foxapisTools({ apiKey: process.env.FOXAPIS_API_KEY }), prompt: '...' });
import { tool } from 'ai';
import { z } from 'zod';

const BASE = 'https://api.foxapis.com';

async function call({ apiKey, baseUrl, fetchImpl }, method, path, { body, query } = {}) {
  if (!apiKey) throw new Error('FoxAPIs: set FOXAPIS_API_KEY or pass { apiKey }. Get a key with free starting credits: https://foxapis.com/trial');
  const qs = query ? '?' + new URLSearchParams(Object.entries(query).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => [k, String(v)])).toString() : '';
  const res = await fetchImpl(baseUrl.replace(/\/+$/, '') + path + qs, {
    method,
    headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json', 'User-Agent': 'foxapis-ai-sdk-tools/1.0' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data; try { data = text ? JSON.parse(text) : null; } catch { data = { raw: text }; }
  if (!res.ok && res.status !== 202) throw new Error('FoxAPIs ' + res.status + ': ' + (data && (data.detail || data.error || data.message) ? JSON.stringify(data.detail || data.error || data.message) : text.slice(0, 200)));
  return data;
}

export function foxapisTools({ apiKey = typeof process !== 'undefined' ? process.env.FOXAPIS_API_KEY : undefined, baseUrl = BASE, fetch: fetchImpl = globalThis.fetch } = {}) {
  const ctx = { apiKey, baseUrl, fetchImpl };
  return {
    foxapis_enrich_person: tool({
      description: 'Use when the user needs verified contact details and identity for a named person (and optionally their company, title, LinkedIn URL or domain). Returns sourced fields; light mode answers at once.',
      inputSchema: z.object({
        name: z.string().describe('Full name of the person'),
        company: z.string().optional().describe('Their company, if known'),
        title: z.string().optional().describe('Their job title, if known'),
        linkedin_url: z.string().optional().describe('LinkedIn profile address, if known'),
        domain: z.string().optional().describe('Company web domain, if known'),
      }),
      execute: async (args) => call(ctx, 'POST', '/v1/enrich_person', { body: { ...args, mode: 'light' } }),
    }),
    foxapis_find_email: tool({
      description: 'Use when the user needs a work email address for a person at a company website. Charged only when an address is found.',
      inputSchema: z.object({
        website: z.string().describe('The company website or domain, for example example.com'),
        name: z.string().optional().describe('The person\'s full name, when known'),
      }),
      execute: async (args) => call(ctx, 'POST', '/v1/find_email', { body: args }),
    }),
    foxapis_uk_company_search: tool({
      description: 'Use when the user needs to look up a company on the United Kingdom company register by name prefix or exact company number. No results, no charge.',
      inputSchema: z.object({
        q: z.string().optional().describe('Company name prefix, matched from the start of the name'),
        company_number: z.string().optional().describe('Exact company number'),
      }),
      execute: async (args) => call(ctx, 'GET', '/v1/companies/search', { query: args }),
    }),
  };
}

export default foxapisTools;

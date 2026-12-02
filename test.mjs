// Runs the three tools through the real `ai` package helpers against a local fake server (no key, no credits, no network beyond localhost).
// Needs: npm i ai zod   (peer dependencies).   node test.mjs
import http from 'node:http';
import assert from 'node:assert/strict';
import { foxapisTools } from './index.mjs';

const seen = [];
const srv = http.createServer((req, res) => {
  let body = ''; req.on('data', (c) => (body += c)); req.on('end', () => {
    seen.push({ method: req.method, url: req.url, auth: req.headers.authorization, body: body ? JSON.parse(body) : null });
    res.setHeader('content-type', 'application/json');
    if (req.headers.authorization !== 'Bearer test-key') { res.statusCode = 401; return res.end(JSON.stringify({ detail: 'bad key' })); }
    res.end(JSON.stringify({ ok: true, path: req.url }));
  });
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const baseUrl = 'http://127.0.0.1:' + srv.address().port;

const tools = foxapisTools({ apiKey: 'test-key', baseUrl });
assert.deepEqual(Object.keys(tools).sort(), ['foxapis_enrich_person', 'foxapis_find_email', 'foxapis_uk_company_search']);
for (const t of Object.values(tools)) { assert.ok(t.description.startsWith('Use when')); assert.ok(t.inputSchema); assert.equal(typeof t.execute, 'function'); }

const a = await tools.foxapis_enrich_person.execute({ name: 'Ada Lovelace', company: 'Analytical Engines' }, { toolCallId: 't1', messages: [] });
assert.equal(a.ok, true);
const b = await tools.foxapis_find_email.execute({ website: 'example.com', name: 'Ada Lovelace' }, { toolCallId: 't2', messages: [] });
assert.equal(b.path, '/v1/find_email');
const c = await tools.foxapis_uk_company_search.execute({ q: 'Acme' }, { toolCallId: 't3', messages: [] });
assert.equal(c.path, '/v1/companies/search?q=Acme');
assert.deepEqual(seen.map((s) => s.method + ' ' + s.url), ['POST /v1/enrich_person', 'POST /v1/find_email', 'GET /v1/companies/search?q=Acme']);
assert.equal(seen[0].body.mode, 'light');
assert.ok(seen.every((s) => s.auth === 'Bearer test-key'));

await assert.rejects(() => foxapisTools({ apiKey: 'wrong', baseUrl }).foxapis_find_email.execute({ website: 'example.com' }, {}), /FoxAPIs 401/);
await assert.rejects(() => foxapisTools({ apiKey: '', baseUrl }).foxapis_find_email.execute({ website: 'example.com' }, {}), /FOXAPIS_API_KEY/);
srv.close();
console.log('foxapis-ai-sdk-tools: ok (3 tools, auth, errors)');

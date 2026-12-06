# foxapis-ai-sdk-tools

FoxAPIs as tools for the [Vercel AI SDK](https://ai-sdk.dev) (v5, `tool()` with `inputSchema`). Three tools: enrich a person, find a work email, search the United Kingdom company register. Each call goes to `https://api.foxapis.com` with your key and spends credits from the same balance as the REST API and MCP; the live price of every call is on https://foxapis.com/pricing?ref=gh-ai-sdk. No results, no charge.

```bash
npm i foxapis-ai-sdk-tools ai zod
```

```js
import { generateText } from 'ai';
import { foxapisTools } from 'foxapis-ai-sdk-tools';

const { text } = await generateText({
  model,                                   // any AI SDK model
  tools: foxapisTools({ apiKey: process.env.FOXAPIS_API_KEY }),
  prompt: 'Find a work email for Ada Lovelace at example.com',
});
```

Get a key with free starting credits: https://foxapis.com/trial?ref=gh-ai-sdk. The key is read from `FOXAPIS_API_KEY` when you do not pass one. Never put it in a URL or in client-side code.

Tools: `foxapis_enrich_person`, `foxapis_find_email`, `foxapis_uk_company_search`. More calls (investor search, changelogs, Show HN data, and so on) are in the [FoxAPIs MCP server](https://foxapis.com/mcp/) and the [REST API](https://foxapis.com/docs/?ref=gh-ai-sdk).

Tested with `node test.mjs` against a local fake server using the real `ai` and `zod` packages (no key, no credits). Not tested against the live API in this package's own tests.

MIT license.

---

Part of the Fox family, made by one developer: [FoxAPIs](https://foxapis.com), [FoxPlug](https://foxplug.com), [GetFoxChat](https://getfoxchat.com) and [MentionFox](https://mentionfox.com). Every product is listed at https://github.com/OsakaSaul/OsakaSaul .

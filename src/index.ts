interface Env {
  B2B_API: Fetcher;
  LEGAL_API: Fetcher;
  MACRO_API: Fetcher;
  SCIENCE_API: Fetcher;
  DEV_OSS_API: Fetcher;
  GEO_CLIMATE_API: Fetcher;
  TRANSPORT_ENERGY_API: Fetcher;
  AGRI_FOOD_COMMERCE_API: Fetcher;
}

interface Backend {
  key: keyof Env;
  prefix: string;
  origin: string;
}

interface McpTool {
  name: string;
  description?: string;
  inputSchema?: Record<string, unknown>;
}

interface RoutedTool {
  exposedName: string;
  originalName: string;
  backendKey: keyof Env;
  origin: string;
  tool: McpTool;
}

const BACKENDS: Backend[] = [
  { key: 'B2B_API', prefix: 'b2b', origin: 'https://us-b2b-intel-api.usb2bintel.workers.dev' },
  { key: 'LEGAL_API', prefix: 'legal', origin: 'https://us-legal-intel-api.usb2bintel.workers.dev' },
  { key: 'MACRO_API', prefix: 'macro', origin: 'https://us-macro-intel-api.usb2bintel.workers.dev' },
  { key: 'SCIENCE_API', prefix: 'science', origin: 'https://us-science-health-intel-api.usb2bintel.workers.dev' },
  { key: 'DEV_OSS_API', prefix: 'dev', origin: 'https://us-dev-oss-intel-api.usb2bintel.workers.dev' },
  { key: 'GEO_CLIMATE_API', prefix: 'geo', origin: 'https://us-geo-climate-intel-api.usb2bintel.workers.dev' },
  { key: 'TRANSPORT_ENERGY_API', prefix: 'transport', origin: 'https://us-transport-energy-intel-api.usb2bintel.workers.dev' },
  { key: 'AGRI_FOOD_COMMERCE_API', prefix: 'agri', origin: 'https://us-agri-food-commerce-intel-api.usb2bintel.workers.dev' },
];

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-API-Key, Mcp-Session-Id',
};

let cachedRoutes: { expiresAt: number; routes: RoutedTool[] } | null = null;

async function fetchBackendTools(b: Backend, env: Env): Promise<Array<{ backend: Backend; tool: McpTool }>> {
  try {
    const res = await env[b.key].fetch(
      new Request(`${b.origin}/mcp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} }),
      }),
    );
    if (!res.ok) return [];
    const json = (await res.json()) as { result?: { tools?: McpTool[] } };
    return (json.result?.tools ?? []).map((tool) => ({ backend: b, tool }));
  } catch {
    return [];
  }
}

async function getRoutedTools(env: Env): Promise<RoutedTool[]> {
  if (cachedRoutes && Date.now() < cachedRoutes.expiresAt) {
    return cachedRoutes.routes;
  }
  const lists = await Promise.all(BACKENDS.map((b) => fetchBackendTools(b, env)));
  const flat = lists.flat();
  const used = new Set<string>();
  const routes: RoutedTool[] = [];

  for (const { backend, tool } of flat) {
    let exposedName = tool.name;
    if (used.has(exposedName)) {
      exposedName = `${backend.prefix}_${tool.name}`;
    }
    used.add(exposedName);
    routes.push({
      exposedName,
      originalName: tool.name,
      backendKey: backend.key,
      origin: backend.origin,
      tool: { ...tool, name: exposedName },
    });
  }

  cachedRoutes = { expiresAt: Date.now() + 300_000, routes };
  return routes;
}

function renderHome(origin: string, toolCount: number): string {
  const cfg = JSON.stringify({ mcpServers: { 'us-intel-gateway': { type: 'http', url: `${origin}/mcp` } } }, null, 2);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>US Public Data Intel — 1-URL Unified MCP Gateway</title>
  <style>
    body { margin:0; font-family:system-ui,-apple-system,sans-serif; background:#090d16; color:#f8fafc; line-height:1.5; }
    .wrap { max-width:860px; margin:0 auto; padding:40px 20px; }
    .pill { display:inline-block; font-size:12px; font-weight:700; padding:4px 10px; border-radius:999px; background:#064e3b; color:#6ee7b7; margin-right:8px; }
    .card { background:#111827; border:1px solid #1f2937; border-radius:14px; padding:22px; margin-top:20px; }
    pre { background:#020617; border:1px solid #1f2937; border-radius:10px; padding:16px; overflow:auto; color:#e2e8f0; }
    a { color:#38bdf8; }
    button { background:#38bdf8; color:#082f49; border:none; border-radius:8px; padding:8px 14px; font-weight:700; cursor:pointer; }
  </style>
</head>
<body>
  <div class="wrap">
    <div><span class="pill">v1.0.0 LIVE</span><span class="pill">7 Backing Workers</span><span class="pill">${toolCount} MCP Tools</span></div>
    <h1>1-URL Unified US Public Data MCP Gateway</h1>
    <p style="color:#94a3b8">Connect Claude Desktop, Cursor, or Windsurf to all 7 US Public Data Intel Workers (${toolCount} live zero-API-key tools) through one zero-hop Streamable HTTP MCP endpoint.</p>
    <p><a href="/health">Health JSON</a> &middot; <a href="/.well-known/mcp/server-card.json">MCP Server Card</a> &middot; <a href="https://intel-hub.usb2bintel.workers.dev">Full API Hub</a> &middot; <a href="https://github.com/Drewwerd33/us-intel-mcp-gateway">GitHub</a></p>
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
        <strong>One-Click mcp.json (All ${toolCount} Tools)</strong>
        <button id="cp">Copy</button>
      </div>
      <pre id="cfg">${cfg}</pre>
    </div>
  </div>
  <script>
    document.getElementById('cp').addEventListener('click', () => {
      navigator.clipboard?.writeText(document.getElementById('cfg').textContent || '');
      const b = document.getElementById('cp'); b.textContent = 'Copied!'; setTimeout(() => b.textContent = 'Copy', 1400);
    });
  </script>
</body>
</html>`;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS_HEADERS });
    const url = new URL(request.url);
    const { pathname, origin } = url;

    if (pathname === '/' || pathname === '/docs') {
      const routes = await getRoutedTools(env);
      return new Response(renderHome(origin, routes.length), {
        status: 200,
        headers: { 'Content-Type': 'text/html; charset=utf-8', ...CORS_HEADERS },
      });
    }

    if (pathname === '/health') {
      const routes = await getRoutedTools(env);
      return new Response(
        JSON.stringify({
          ok: routes.length >= 30,
          service: 'us-intel-mcp-gateway',
          version: '1.1.0',
          backends: BACKENDS.length,
          totalTools: routes.length,
          mcp: `${origin}/mcp`,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS } },
      );
    }

    if (pathname === '/.well-known/mcp/server-card.json') {
      const routes = await getRoutedTools(env);
      return new Response(
        JSON.stringify({
          serverInfo: {
            name: 'us-intel-mcp-gateway',
            title: 'US Public Data Intel — Unified MCP Gateway',
            version: '1.1.0',
            description: 'Single Streamable HTTP MCP endpoint aggregating all 7 US Public Data Intel Workers.',
          },
          transport: { type: 'streamable-http', endpoint: `${origin}/mcp` },
          capabilities: { tools: {} },
          tools: routes.map((r) => r.tool),
        }),
        { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS } },
      );
    }

    if (pathname === '/mcp') {
      if (request.method === 'GET') {
        const routes = await getRoutedTools(env);
        return new Response(
          JSON.stringify({
            ok: true,
            protocol: 'mcp-streamable-http',
            endpoint: `${origin}/mcp`,
            backends: BACKENDS.length,
            totalTools: routes.length,
            tools: routes.map((r) => r.exposedName),
          }),
          { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS } },
        );
      }
      if (request.method !== 'POST') {
        return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers: CORS_HEADERS });
      }
      let body: { jsonrpc?: string; id?: string | number | null; method?: string; params?: Record<string, unknown> };
      try {
        body = (await request.json()) as typeof body;
      } catch {
        return new Response(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }), {
          status: 400,
          headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
        });
      }
      // A JSON body of `null`, an array, or a primitive parses fine but is not a JSON-RPC request object.
      // Reject it with -32600 instead of dereferencing it (which threw and surfaced as a Cloudflare 1101 / HTTP 500).
      if (body === null || typeof body !== 'object' || Array.isArray(body)) {
        return new Response(
          JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid Request: body must be a single JSON-RPC request object' } }),
          { status: 400, headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS } },
        );
      }
      const id = body.id ?? null;
      const method = body.method ?? '';
      const reply = (result: unknown) =>
        new Response(JSON.stringify({ jsonrpc: '2.0', id, result }), {
          status: 200,
          headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS },
        });

      if (method === 'initialize') {
        return reply({
          protocolVersion: '2025-03-26',
          capabilities: { tools: {} },
          serverInfo: { name: 'us-intel-mcp-gateway', version: '1.1.0' },
        });
      }
      if (method === 'notifications/initialized') return new Response(null, { status: 202, headers: CORS_HEADERS });
      if (method === 'ping') return reply({});

      if (method === 'tools/list') {
        const routes = await getRoutedTools(env);
        return reply({ tools: routes.map((r) => r.tool) });
      }

      if (method === 'tools/call') {
        const params = body.params ?? {};
        const reqName = typeof params.name === 'string' ? params.name : '';
        const routes = await getRoutedTools(env);
        const match = routes.find((r) => r.exposedName === reqName);
        if (!match) {
          return reply({
            isError: true,
            content: [{ type: 'text', text: `Unknown tool: ${reqName}` }],
          });
        }
        const upstreamRes = await env[match.backendKey].fetch(
          new Request(`${match.origin}/mcp`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              jsonrpc: '2.0',
              id,
              method: 'tools/call',
              params: { name: match.originalName, arguments: params.arguments ?? {} },
            }),
          }),
        );
        const text = await upstreamRes.text();
        return new Response(text, {
          status: upstreamRes.status,
          headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS },
        });
      }

      return new Response(JSON.stringify({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
      });
    }

    return new Response(JSON.stringify({ ok: false, error: 'Not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
    });
  },
};

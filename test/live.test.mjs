import assert from 'node:assert/strict';

const BASE_URL = (process.env.BASE_URL || 'https://mcp-gateway.usb2bintel.workers.dev').replace(/\/$/, '');

async function rpc(id, method, params = {}) {
  const r = await fetch(`${BASE_URL}/mcp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id, method, params }),
  });
  assert.equal(r.status, 200);
  return r.json();
}

async function run() {
  console.log(`Testing ${BASE_URL}`);
  const h = await (await fetch(`${BASE_URL}/health`)).json();
  assert.equal(h.ok, true);
  assert.equal(h.backends, 7);
  assert.ok(h.totalTools >= 39, `Expected >= 39 tools, got ${h.totalTools}`);
  console.log(`PASS: /health (7 backends, ${h.totalTools} tools)`);

  const init = await rpc(1, 'initialize');
  assert.equal(init.result.serverInfo.name, 'us-intel-mcp-gateway');
  console.log('PASS: MCP initialize');

  const list = await rpc(2, 'tools/list');
  assert.equal(list.result.tools.length, h.totalTools);
  console.log(`PASS: MCP tools/list (${list.result.tools.length} unique tools)`);

  // Call tools across 3 different backing Workers via zero-hop Service Bindings
  const calls = [
    ['get_treasury_debt', { limit: 1 }],
    ['get_pypi_package', { name: 'fastapi' }],
    ['decode_vin', { vin: '4T1B11HK5JU123456' }],
  ];
  for (let i = 0; i < calls.length; i++) {
    const [name, args] = calls[i];
    const res = await rpc(10 + i, 'tools/call', { name, arguments: args });
    assert.ok(!res.result.isError, `Tool ${name} errored`);
    assert.ok(res.result.structuredContent.count >= 1, `Tool ${name} returned 0 items`);
    console.log(`PASS: Gateway tools/call ${name} (count=${res.result.structuredContent.count})`);
  }

  console.log('\nALL MCP GATEWAY TESTS PASSED!');
}

run().catch((err) => {
  console.error('GATEWAY TEST FAILED:', err);
  process.exit(1);
});

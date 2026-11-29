// Test helper. Credentials come only from the caller's ephemeral fixture environment.
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const url = new URL(process.env.VH_MCP_TEST_URL);
if (url.hostname !== '127.0.0.1') throw new Error('This fixture helper only calls loopback.');
const client = new Client({ name: 'viralhunt-http-fixture', version: '1.0.0' });
try {
  await client.connect(new StreamableHTTPClientTransport(url, {
    requestInit: { headers: { Authorization: `Bearer ${process.env.VH_MCP_TEST_TOKEN}` } },
  }));
  const { tools } = await client.listTools();
  if (tools.length !== 34 || !tools.find(t => t.name === 'viralhunt_account')) throw new Error('Incomplete tool discovery');
  await client.ping();
  const denied = await client.callTool({ name: 'viralhunt_schedule', arguments: { body: 'fixture', draft: true } });
  if (!denied.isError) throw new Error('Read-only OAuth grant wrote a draft');
  console.log('SDK client: initialization, discovery, ping and permission refusal passed.');
} finally { await client.close(); }

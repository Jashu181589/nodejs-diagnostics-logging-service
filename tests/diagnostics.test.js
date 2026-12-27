const { after, before, beforeEach, describe, it } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { createDiagnosticsServer } = require('../src/server');
const { createApp } = require('../src/app');
const { clearRecordedLogs } = require('../src/utils/logger');

describe('diagnostics HTTP service', () => {
  let service;
  let baseUrl;

  before(async () => {
    service = createDiagnosticsServer();
    const addr = await service.start(0);
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  beforeEach(() => {
    clearRecordedLogs();
  });

  after(async () => {
    await service.stop();
  });

  async function getJson(path) {
    const response = await fetch(`${baseUrl}${path}`);
    const body = await response.json();
    return { status: response.status, body };
  }

  it('GET /health returns service health status', async () => {
    const { status, body } = await getJson('/health');
    assert.equal(status, 200);
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'nodejs-diagnostics-logging-service');
    assert.equal(typeof body.uptimeSeconds, 'number');
  });

  it('GET /api/diagnostics returns full diagnostics summary', async () => {
    const { status, body } = await getJson('/api/diagnostics');
    assert.equal(status, 200);
    assert.equal(body.status, 'ok');
    assert.ok(body.runtime);
    assert.ok(body.environment);
    assert.equal(typeof body.recentLogCount, 'number');
  });

  it('GET /api/diagnostics/runtime returns Node.js runtime details', async () => {
    const { status, body } = await getJson('/api/diagnostics/runtime');
    assert.equal(status, 200);
    assert.equal(body.nodeVersion, process.version);
    assert.equal(body.platform, process.platform);
    assert.equal(typeof body.memoryUsage.rss, 'number');
  });

  it('GET /api/diagnostics/logs returns recorded request and diagnostic logs', async () => {
    await getJson('/health');
    const { status, body } = await getJson('/api/diagnostics/logs');
    assert.equal(status, 200);
    assert.ok(body.count >= 1);
    assert.ok(Array.isArray(body.logs));
  });

  it('returns 404 for unknown endpoints and records error event', async () => {
    const { status, body } = await getJson('/api/unknown');
    assert.equal(status, 404);
    assert.equal(body.error.status, 404);

    const logsRes = await getJson('/api/diagnostics/logs');
    assert.ok(logsRes.body.logs.some((entry) => entry.namespace === 'app:error'));
  });

  it('handles internal route errors cleanly with 500 JSON response', async () => {
    const failingServer = http.createServer(
      createApp({
        routeHandler() {
          throw new Error('Simulated failure');
        },
      })
    );

    const failingUrl = await new Promise((resolve) => {
      failingServer.listen(0, '127.0.0.1', () => {
        const { port } = failingServer.address();
        resolve(`http://127.0.0.1:${port}`);
      });
    });

    try {
      const response = await fetch(`${failingUrl}/api/diagnostics`);
      const body = await response.json();
      assert.equal(response.status, 500);
      assert.equal(body.error.status, 500);
      assert.equal(body.error.message, 'Internal server error');
    } finally {
      await new Promise((resolve) => failingServer.close(resolve));
    }
  });
});

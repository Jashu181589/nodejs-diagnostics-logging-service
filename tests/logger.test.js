const { after, beforeEach, describe, it } = require('node:test');
const assert = require('node:assert/strict');
const util = require('node:util');
const {
  debug,
  loggers,
  createNamespacedLogger,
  recordEvent,
  getRecordedLogs,
  clearRecordedLogs,
  enableNamespaces,
  isNamespaceEnabled,
} = require('../src/utils/logger');

describe('logger and debug namespaces', () => {
  const originalEnable = process.env.DEBUG || '';

  beforeEach(() => {
    clearRecordedLogs();
  });

  after(() => {
    enableNamespaces(originalEnable);
  });

  it('exposes the expected application namespaces', () => {
    assert.equal(loggers.server.namespace, 'app:server');
    assert.equal(loggers.http.namespace, 'app:http');
    assert.equal(loggers.diagnostics.namespace, 'app:diagnostics');
    assert.equal(loggers.error.namespace, 'app:error');
  });

  it('enables and filters namespaces via debug.enable()', () => {
    enableNamespaces('app:diagnostics,app:error');
    assert.equal(isNamespaceEnabled('app:diagnostics'), true);
    assert.equal(isNamespaceEnabled('app:error'), true);
    assert.equal(isNamespaceEnabled('app:http'), false);

    enableNamespaces('app:*');
    assert.equal(isNamespaceEnabled('app:http'), true);
    assert.equal(isNamespaceEnabled('app:server'), true);
  });

  it('captures formatted output when namespace is enabled', () => {
    const customLogger = createNamespacedLogger('app:test-capture');
    const captured = [];
    customLogger.log = (...args) => captured.push(util.format(...args));
    enableNamespaces('app:test-capture');

    customLogger('diagnostic check %s', 'ok');
    assert.equal(captured.length, 1);
    assert.match(captured[0], /app:test-capture/);
    assert.match(captured[0], /diagnostic check ok/);
  });

  it('records and retrieves diagnostic events', () => {
    recordEvent('app:server', 'Startup complete', { port: 3000 });
    const logs = getRecordedLogs(10);
    assert.equal(logs.length, 1);
    assert.equal(logs[0].namespace, 'app:server');
    assert.equal(logs[0].message, 'Startup complete');
    assert.equal(typeof debug, 'function');
  });
});

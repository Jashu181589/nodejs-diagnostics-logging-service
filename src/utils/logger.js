const debug = require('debug');

const MAX_LOG_ENTRIES = 100;
const logBuffer = [];

function createNamespacedLogger(namespace) {
  return debug(namespace);
}

const loggers = {
  server: createNamespacedLogger('app:server'),
  http: createNamespacedLogger('app:http'),
  diagnostics: createNamespacedLogger('app:diagnostics'),
  error: createNamespacedLogger('app:error'),
};

function recordEvent(namespace, message, metadata = {}) {
  const entry = {
    timestamp: new Date().toISOString(),
    namespace,
    message,
    metadata,
  };
  logBuffer.push(entry);
  if (logBuffer.length > MAX_LOG_ENTRIES) {
    logBuffer.shift();
  }
  return entry;
}

function getRecordedLogs(limit = 50) {
  const count = Math.max(1, Math.min(Number(limit) || 50, MAX_LOG_ENTRIES));
  return logBuffer.slice(-count);
}

function clearRecordedLogs() {
  logBuffer.length = 0;
}

function enableNamespaces(pattern) {
  debug.enable(pattern);
}

function isNamespaceEnabled(namespace) {
  return debug.enabled(namespace);
}

module.exports = {
  debug,
  loggers,
  createNamespacedLogger,
  recordEvent,
  getRecordedLogs,
  clearRecordedLogs,
  enableNamespaces,
  isNamespaceEnabled,
};

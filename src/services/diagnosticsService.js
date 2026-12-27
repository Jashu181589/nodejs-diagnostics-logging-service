const os = require('node:os');
const { loggers, recordEvent, getRecordedLogs } = require('../utils/logger');

function getHealthStatus() {
  loggers.diagnostics('Checking service health');
  recordEvent('app:diagnostics', 'Health check requested');
  return {
    status: 'ok',
    service: 'nodejs-diagnostics-logging-service',
    uptimeSeconds: Math.round(process.uptime() * 100) / 100,
    timestamp: new Date().toISOString(),
  };
}

function getRuntimeInfo() {
  loggers.diagnostics('Collecting runtime information');
  recordEvent('app:diagnostics', 'Runtime info collected');
  const mem = process.memoryUsage();
  return {
    nodeVersion: process.version,
    platform: process.platform,
    arch: process.arch,
    pid: process.pid,
    uptimeSeconds: Math.round(process.uptime() * 100) / 100,
    memoryUsage: {
      rss: mem.rss,
      heapTotal: mem.heapTotal,
      heapUsed: mem.heapUsed,
    },
    cpuCount: os.cpus().length,
  };
}

function getEnvironmentInfo() {
  return {
    nodeEnv: process.env.NODE_ENV || 'development',
    debugPattern: process.env.DEBUG || '',
    hostname: os.hostname(),
    cwd: process.cwd(),
  };
}

function getDiagnosticsSummary() {
  loggers.diagnostics('Building full diagnostics summary');
  const runtime = getRuntimeInfo();
  const environment = getEnvironmentInfo();
  const recentLogs = getRecordedLogs(10);

  return {
    service: 'nodejs-diagnostics-logging-service',
    status: 'ok',
    timestamp: new Date().toISOString(),
    runtime,
    environment,
    recentLogCount: recentLogs.length,
  };
}

function getDiagnosticLogs(limit) {
  loggers.diagnostics('Retrieving recorded diagnostic logs');
  const logs = getRecordedLogs(limit);
  return {
    count: logs.length,
    logs,
  };
}

module.exports = {
  getHealthStatus,
  getRuntimeInfo,
  getEnvironmentInfo,
  getDiagnosticsSummary,
  getDiagnosticLogs,
};

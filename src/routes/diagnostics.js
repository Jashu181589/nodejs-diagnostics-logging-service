const {
  getHealthStatus,
  getRuntimeInfo,
  getDiagnosticsSummary,
  getDiagnosticLogs,
} = require('../services/diagnosticsService');

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

function handleDiagnosticsRoutes(req, res, parsedUrl) {
  if (req.method !== 'GET') {
    return false;
  }

  const pathname = parsedUrl.pathname;

  if (pathname === '/health') {
    sendJson(res, 200, getHealthStatus());
    return true;
  }

  if (pathname === '/api/diagnostics') {
    sendJson(res, 200, getDiagnosticsSummary());
    return true;
  }

  if (pathname === '/api/diagnostics/runtime') {
    sendJson(res, 200, getRuntimeInfo());
    return true;
  }

  if (pathname === '/api/diagnostics/logs') {
    const limit = parsedUrl.searchParams.get('limit');
    sendJson(res, 200, getDiagnosticLogs(limit));
    return true;
  }

  return false;
}

module.exports = {
  sendJson,
  handleDiagnosticsRoutes,
};

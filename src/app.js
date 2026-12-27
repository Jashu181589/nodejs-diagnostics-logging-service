const { URL } = require('node:url');
const { attachRequestLogger } = require('./middleware/requestLogger');
const { handleDiagnosticsRoutes, sendJson } = require('./routes/diagnostics');
const { loggers, recordEvent } = require('./utils/logger');

function createApp(options = {}) {
  const routeHandler = options.routeHandler || handleDiagnosticsRoutes;

  return function requestHandler(req, res) {
    attachRequestLogger(req, res);

    try {
      const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
      const handled = routeHandler(req, res, parsedUrl);
      if (handled) {
        return;
      }

      loggers.error('Route not found: %s %s', req.method, parsedUrl.pathname);
      recordEvent('app:error', `Route not found: ${req.method} ${parsedUrl.pathname}`, {
        statusCode: 404,
      });

      sendJson(res, 404, {
        error: {
          status: 404,
          message: `Route ${req.method} ${parsedUrl.pathname} not found`,
        },
      });
    } catch (error) {
      loggers.error('Unhandled request error: %s', error.message);
      recordEvent('app:error', `Unhandled error: ${error.message}`, {
        statusCode: 500,
      });

      sendJson(res, 500, {
        error: {
          status: 500,
          message: 'Internal server error',
        },
      });
    }
  };
}

module.exports = {
  createApp,
};

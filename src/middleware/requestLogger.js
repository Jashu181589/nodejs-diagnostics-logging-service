const { loggers, recordEvent } = require('../utils/logger');

function attachRequestLogger(req, res) {
  const startNs = process.hrtime.bigint();
  loggers.http('Incoming %s %s', req.method, req.url);

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startNs) / 1e6;
    const rounded = Math.round(durationMs * 100) / 100;
    loggers.http('%s %s -> %d (%sms)', req.method, req.url, res.statusCode, rounded);
    recordEvent('app:http', `${req.method} ${req.url} -> ${res.statusCode}`, {
      statusCode: res.statusCode,
      durationMs: rounded,
    });
  });
}

module.exports = {
  attachRequestLogger,
};

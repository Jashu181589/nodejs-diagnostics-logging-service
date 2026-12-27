const http = require('node:http');
const { createApp } = require('./app');
const { loggers, recordEvent } = require('./utils/logger');

function createDiagnosticsServer(options = {}) {
  const server = http.createServer(createApp(options));

  function start(port = Number(process.env.PORT) || 3000) {
    return new Promise((resolve) => {
      server.listen(port, '127.0.0.1', () => {
        const address = server.address();
        loggers.server('Diagnostics server started on port %d', address.port);
        recordEvent('app:server', `Server listening on port ${address.port}`);
        resolve(address);
      });
    });
  }

  function stop() {
    loggers.server('Stopping diagnostics server');
    return new Promise((resolve) => {
      server.close(() => resolve());
    });
  }

  return {
    server,
    start,
    stop,
  };
}

if (require.main === module) {
  const instance = createDiagnosticsServer();
  instance.start().then((addr) => {
    console.log(`nodejs-diagnostics-logging-service listening on port ${addr.port}`);
  });
}

module.exports = {
  createDiagnosticsServer,
};

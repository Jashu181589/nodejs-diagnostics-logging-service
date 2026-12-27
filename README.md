# Node.js Application Diagnostics and Logging Service

A lightweight Node.js (CommonJS) HTTP diagnostics and structured logging service powered by `debug`.

## Endpoints

- `GET /health` — Service health status
- `GET /api/diagnostics` — Combined runtime, environment, and diagnostic summary
- `GET /api/diagnostics/runtime` — Node.js runtime and memory metrics
- `GET /api/diagnostics/logs` — Recent recorded diagnostic events

## Logging Namespaces

Configured via the `DEBUG` environment variable (for example `DEBUG=app:*`):

- `app:server`
- `app:http`
- `app:diagnostics`
- `app:error`

## Usage

```bash
npm install
DEBUG=app:* npm start
```

## Testing

```bash
npm test
```

Uses the built-in Node.js test runner (`node --test`).

const JSON_CONTENT_TYPE = 'application/json; charset=utf-8';

class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

function sendJson(res, status, payload, headers = {}) {
  res.writeHead(status, { 'Content-Type': JSON_CONTENT_TYPE, ...headers });
  res.end(JSON.stringify(payload));
}

function sendNoContent(res) {
  res.writeHead(204);
  res.end();
}

function sendError(res, status, message, details, headers = {}) {
  const error = { status, message };
  if (details) {
    error.details = details;
  }
  sendJson(res, status, { error }, headers);
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

async function parseBody(req) {
  const raw = await readBody(req);

  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    throw new HttpError(400, 'Invalid JSON in request body');
  }

  const isObject = body !== null && typeof body === 'object' && !Array.isArray(body);
  if (!isObject) {
    throw new HttpError(400, 'Request body must be a JSON object');
  }
  return body;
}

module.exports = { HttpError, sendJson, sendNoContent, sendError, parseBody };

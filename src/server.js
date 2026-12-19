const http = require('http');
const { route } = require('./router');
const { HttpError, sendError } = require('./utils');

const PORT = process.env.PORT || 3000;

function logRequest(req, res) {
  const start = Date.now();
  res.on('finish', () => {
    const time = new Date(start).toISOString();
    console.log(`[${time}] ${req.method} ${req.url} ${res.statusCode} - ${Date.now() - start}ms`);
  });
}

function handleError(err, res) {
  if (err instanceof HttpError) {
    sendError(res, err.status, err.message, err.details);
    return;
  }
  console.error(err);
  sendError(res, 500, 'Internal Server Error');
}

const server = http.createServer(async (req, res) => {
  logRequest(req, res);
  try {
    await route(req, res);
  } catch (err) {
    handleError(err, res);
  }
});

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

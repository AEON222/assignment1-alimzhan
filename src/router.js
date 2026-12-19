const handlers = require('./handlers');
const { sendError } = require('./utils');

const routes = [
  { path: '/', methods: { GET: handlers.getInfo } },
  { path: '/api/tasks', methods: { GET: handlers.listTasks, POST: handlers.createTask } },
  {
    path: '/api/tasks/:id',
    methods: {
      GET: handlers.getTask,
      PUT: handlers.replaceTask,
      PATCH: handlers.updateTask,
      DELETE: handlers.deleteTask,
    },
  },
];

function matchPath(pattern, pathname) {
  const patternParts = pattern.split('/').filter(Boolean);
  const pathParts = pathname.split('/').filter(Boolean);
  if (patternParts.length !== pathParts.length) {
    return null;
  }

  const params = {};
  for (let i = 0; i < patternParts.length; i++) {
    if (patternParts[i].startsWith(':')) {
      params[patternParts[i].slice(1)] = pathParts[i];
    } else if (patternParts[i] !== pathParts[i]) {
      return null;
    }
  }
  return params;
}

async function route(req, res) {
  const url = new URL(req.url, 'http://localhost');

  for (const { path, methods } of routes) {
    const params = matchPath(path, url.pathname);
    if (!params) {
      continue;
    }

    const handler = methods[req.method];
    if (!handler) {
      const allow = Object.keys(methods).join(', ');
      sendError(res, 405, `Method ${req.method} not allowed`, undefined, { Allow: allow });
      return;
    }

    await handler(req, res, { params, query: url.searchParams });
    return;
  }

  sendError(res, 404, 'Route not found');
}

module.exports = { route };

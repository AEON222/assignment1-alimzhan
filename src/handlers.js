const { randomUUID } = require('crypto');
const { readAll, writeAll } = require('./storage');
const { validateTask, pickTaskFields } = require('./validate');
const { HttpError, sendJson, sendNoContent, parseBody } = require('./utils');

const BASE_PATH = '/api/tasks';

function getInfo(req, res) {
  sendJson(res, 200, {
    data: {
      name: 'Adil Alimzhan',
      group: 'SE-2534',
      variant: 0,
      resource: 'tasks',
      endpoints: [
        'GET /',
        `GET ${BASE_PATH}`,
        `GET ${BASE_PATH}?status=<todo|in-progress|done>`,
        `GET ${BASE_PATH}/:id`,
        `POST ${BASE_PATH}`,
        `PUT ${BASE_PATH}/:id`,
        `PATCH ${BASE_PATH}/:id`,
        `DELETE ${BASE_PATH}/:id`,
      ],
    },
  });
}

async function listTasks(req, res, { query }) {
  const tasks = await readAll();
  const status = query.get('status');

  const result =
    status === null
      ? tasks
      : tasks.filter((task) => String(task.status).toLowerCase() === status.toLowerCase());

  sendJson(res, 200, { count: result.length, data: result });
}

async function getTask(req, res, { params }) {
  const tasks = await readAll();
  const task = tasks.find((item) => item.id === params.id);
  if (!task) {
    throw new HttpError(404, 'Task not found');
  }
  sendJson(res, 200, { data: task });
}

async function createTask(req, res) {
  const body = await parseBody(req);
  const errors = validateTask(body);
  if (errors.length > 0) {
    throw new HttpError(400, 'Validation failed', errors);
  }

  const now = new Date().toISOString();
  const task = { id: randomUUID(), ...pickTaskFields(body), createdAt: now, updatedAt: now };

  const tasks = await readAll();
  tasks.push(task);
  await writeAll(tasks);

  sendJson(res, 201, { data: task }, { Location: `${BASE_PATH}/${task.id}` });
}

async function saveChanges(req, res, id, partial) {
  const tasks = await readAll();
  const index = tasks.findIndex((item) => item.id === id);
  if (index === -1) {
    throw new HttpError(404, 'Task not found');
  }

  const body = await parseBody(req);
  const errors = validateTask(body, { partial });
  if (errors.length > 0) {
    throw new HttpError(400, 'Validation failed', errors);
  }

  const old = tasks[index];
  const fields = partial ? { ...old, ...body } : body;
  const updated = {
    id: old.id,
    ...pickTaskFields(fields),
    createdAt: old.createdAt,
    updatedAt: new Date().toISOString(),
  };

  tasks[index] = updated;
  await writeAll(tasks);
  sendJson(res, 200, { data: updated });
}

function replaceTask(req, res, { params }) {
  return saveChanges(req, res, params.id, false);
}

function updateTask(req, res, { params }) {
  return saveChanges(req, res, params.id, true);
}

async function deleteTask(req, res, { params }) {
  const tasks = await readAll();
  const index = tasks.findIndex((item) => item.id === params.id);
  if (index === -1) {
    throw new HttpError(404, 'Task not found');
  }
  tasks.splice(index, 1);
  await writeAll(tasks);
  sendNoContent(res);
}

module.exports = {
  getInfo,
  listTasks,
  getTask,
  createTask,
  replaceTask,
  updateTask,
  deleteTask,
};

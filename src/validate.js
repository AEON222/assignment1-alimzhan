const STATUSES = ['todo', 'in-progress', 'done'];
const FIELDS = ['title', 'description', 'status', 'dueDate'];
const REQUIRED_FIELDS = ['title', 'status'];

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const rules = {
  title: (value) =>
    typeof value === 'string' && value.trim().length >= 1 && value.length <= 100
      ? null
      : 'title must be a string of 1-100 characters',
  description: (value) => (typeof value === 'string' ? null : 'description must be a string'),
  status: (value) =>
    STATUSES.includes(value) ? null : `status must be one of: ${STATUSES.join(', ')}`,
  dueDate: (value) =>
    isValidDate(value) ? null : 'dueDate must be a valid date in YYYY-MM-DD format',
};

function validateTask(body, { partial = false } = {}) {
  const errors = [];

  for (const field of FIELDS) {
    if (body[field] === undefined) {
      if (!partial && REQUIRED_FIELDS.includes(field)) {
        errors.push(`${field} is required`);
      }
      continue;
    }
    const error = rules[field](body[field]);
    if (error) {
      errors.push(error);
    }
  }

  if (partial && FIELDS.every((field) => body[field] === undefined)) {
    errors.push(`at least one of these fields is required: ${FIELDS.join(', ')}`);
  }

  return errors;
}

function pickTaskFields(body) {
  const task = {};
  for (const field of FIELDS) {
    if (body[field] !== undefined) {
      task[field] = body[field];
    }
  }
  return task;
}

module.exports = { validateTask, pickTaskFields };

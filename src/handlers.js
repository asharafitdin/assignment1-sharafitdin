const crypto = require("node:crypto");
const storage = require("./storage");
const { HttpError, sendJson, readBody, parseJsonObject } = require("./utils");
const { validateExpense } = require("./validate");

const BASE_PATH = "/api/expenses";

const STUDENT = { fullName: "Sharafitdin Alina", group: "SE2532", variant: 9 };

function parseAndValidate(raw, { partial }) {
  const body = parseJsonObject(raw);
  const { errors, value } = validateExpense(body, { partial });
  if (errors.length > 0) throw new HttpError(400, "Validation failed", errors);
  return value;
}

function findIndexOrThrow(records, id) {
  const index = records.findIndex((record) => record.id === id);
  if (index === -1) throw new HttpError(404, "Expense not found");
  return index;
}

async function info(req, res) {
  sendJson(res, 200, {
    data: {
      ...STUDENT,
      resource: "expenses",
      endpoints: [
        "GET /",
        `GET ${BASE_PATH}?category=<value>`,
        `GET ${BASE_PATH}/:id`,
        `POST ${BASE_PATH}`,
        `PUT ${BASE_PATH}/:id`,
        `PATCH ${BASE_PATH}/:id`,
        `DELETE ${BASE_PATH}/:id`,
      ],
    },
  });
}

async function list(req, res, { url }) {
  let records = await storage.readAll();
  const category = url.searchParams.get("category");
  if (category !== null) {
    const wanted = category.toLowerCase();
    records = records.filter((r) => r.category.toLowerCase() === wanted);
  }
  sendJson(res, 200, { count: records.length, data: records });
}

async function getOne(req, res, { params }) {
  const records = await storage.readAll();
  sendJson(res, 200, { data: records[findIndexOrThrow(records, params.id)] });
}

async function create(req, res) {
  const raw = await readBody(req);
  const value = parseAndValidate(raw, { partial: false });
  const now = new Date().toISOString();
  const record = {
    id: crypto.randomUUID(),
    ...value,
    createdAt: now,
    updatedAt: now,
  };

  await storage.withLock(async () => {
    const records = await storage.readAll();
    records.push(record);
    await storage.writeAll(records);
  });

  sendJson(
    res,
    201,
    { data: record },
    { Location: `${BASE_PATH}/${record.id}` },
  );
}

function modify({ partial }) {
  return async (req, res, { params }) => {
    const raw = await readBody(req);
    const updated = await storage.withLock(async () => {
      const records = await storage.readAll();
      const index = findIndexOrThrow(records, params.id);
      const value = parseAndValidate(raw, { partial });
      const existing = records[index];
      const updatedAt = new Date().toISOString();

      records[index] = partial
        ? { ...existing, ...value, updatedAt }
        : {
            id: existing.id,
            ...value,
            createdAt: existing.createdAt,
            updatedAt,
          };

      await storage.writeAll(records);
      return records[index];
    });
    sendJson(res, 200, { data: updated });
  };
}

async function remove(req, res, { params }) {
  await storage.withLock(async () => {
    const records = await storage.readAll();
    records.splice(findIndexOrThrow(records, params.id), 1);
    await storage.writeAll(records);
  });
  sendJson(res, 204);
}

module.exports = {
  info,
  list,
  getOne,
  create,
  replace: modify({ partial: false }),
  patch: modify({ partial: true }),
  remove,
};

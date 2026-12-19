const handlers = require("./handlers");
const { HttpError, sendError } = require("./utils");

const routes = [
  { path: "/", methods: { GET: handlers.info } },
  {
    path: "/api/expenses",
    methods: { GET: handlers.list, POST: handlers.create },
  },
  {
    path: "/api/expenses/:id",
    methods: {
      GET: handlers.getOne,
      PUT: handlers.replace,
      PATCH: handlers.patch,
      DELETE: handlers.remove,
    },
  },
];

function matchPath(pattern, pathname) {
  const patternParts = pattern.split("/").filter(Boolean);
  const pathParts = pathname.split("/").filter(Boolean);
  if (patternParts.length !== pathParts.length) return null;

  const params = {};
  for (let i = 0; i < patternParts.length; i++) {
    if (patternParts[i].startsWith(":")) {
      params[patternParts[i].slice(1)] = decodeURIComponent(pathParts[i]);
    } else if (patternParts[i] !== pathParts[i]) {
      return null;
    }
  }
  return params;
}

function parseUrl(req) {
  try {
    return new URL(req.url, "http://localhost");
  } catch {
    throw new HttpError(400, "Bad request URL");
  }
}

async function route(req, res) {
  const url = parseUrl(req);

  for (const { path, methods } of routes) {
    let params;
    try {
      params = matchPath(path, url.pathname);
    } catch {
      throw new HttpError(400, "Bad request URL");
    }
    if (!params) continue;

    if (!Object.hasOwn(methods, req.method)) {
      const allow = Object.keys(methods).join(", ");
      return sendError(res, 405, "Method not allowed", undefined, {
        Allow: allow,
      });
    }
    return methods[req.method](req, res, { params, url });
  }

  return sendError(res, 404, "Route not found");
}

module.exports = { route };

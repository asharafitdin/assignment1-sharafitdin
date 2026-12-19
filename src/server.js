const http = require("node:http");
const { route } = require("./router");
const { HttpError, sendError } = require("./utils");

const PORT = process.env.PORT || 3000;

function handleError(err, res) {
  if (res.headersSent) {
    res.end();
    return;
  }
  if (err instanceof HttpError) {
    sendError(res, err.status, err.message, err.details);
    return;
  }
  console.error(err); // the stack trace stays on the server
  sendError(res, 500, "Internal server error");
}

const server = http.createServer(async (req, res) => {
  const startedAt = Date.now();

  res.on("finish", () => {
    const time = new Date().toISOString();
    console.log(
      `[${time}] ${req.method} ${req.url} ${res.statusCode} - ${Date.now() - startedAt}ms`,
    );
  });

  try {
    await route(req, res);
  } catch (err) {
    handleError(err, res);
  }
});

server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

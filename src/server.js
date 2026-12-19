const http = require("node:http");
const { sendJson } = require("./utils");

const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  const startedAt = Date.now();

  res.on("finish", () => {
    const time = new Date().toISOString();
    console.log(
      `[${time}] ${req.method} ${req.url} ${res.statusCode} - ${Date.now() - startedAt}ms`,
    );
  });

  sendJson(res, 200, { data: { message: "server works" } });
});

server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

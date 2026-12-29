const { before, after, test } = require("node:test");
const assert = require("node:assert/strict");

const { app } = require("../server");

let httpServer;
let baseUrl;

before(async () => {
  await new Promise((resolve) => {
    httpServer = app.listen(0, "127.0.0.1", resolve);
  });
  baseUrl = `http://127.0.0.1:${httpServer.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    httpServer.close((error) => (error ? reject(error) : resolve()));
  });
});

test("GET /api/health returns ok", async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  const body = await response.json();

  assert.equal(response.status, 200);
  // Deliberately broken to verify CI blocks the Railway deploy.
  assert.deepEqual(body, { status: "broken" });
});

// Set CLIENT_URL before requiring the app so the CORS allow-list is configured.
process.env.CLIENT_URL =
  "https://courses-frontend.up.railway.app, http://localhost:5173";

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

test("CORS allows the CLIENT_URL origin", async () => {
  const response = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: "https://courses-frontend.up.railway.app" }
  });

  assert.equal(response.status, 200);
  assert.equal(
    response.headers.get("access-control-allow-origin"),
    "https://courses-frontend.up.railway.app"
  );
});

test("CORS allows every origin listed in CLIENT_URL", async () => {
  const response = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: "http://localhost:5173" }
  });

  assert.equal(response.headers.get("access-control-allow-origin"), "http://localhost:5173");
});

test("CORS does not allow origins missing from CLIENT_URL", async () => {
  const response = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: "https://not-allowed.example" }
  });

  assert.equal(response.status, 200);
  assert.equal(response.headers.get("access-control-allow-origin"), null);
});

test("CORS preflight from a CLIENT_URL origin allows PUT with JSON", async () => {
  const response = await fetch(`${baseUrl}/api/courses/000000000000000000000000`, {
    method: "OPTIONS",
    headers: {
      Origin: "https://courses-frontend.up.railway.app",
      "Access-Control-Request-Method": "PUT",
      "Access-Control-Request-Headers": "content-type"
    }
  });

  assert.equal(response.status, 204);
  assert.equal(
    response.headers.get("access-control-allow-origin"),
    "https://courses-frontend.up.railway.app"
  );
  assert.match(response.headers.get("access-control-allow-methods") || "", /PUT/);
  assert.match(response.headers.get("access-control-allow-headers") || "", /content-type/i);
});

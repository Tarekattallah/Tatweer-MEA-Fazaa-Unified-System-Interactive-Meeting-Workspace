const baseUrl = (process.env.APP_URL || "http://localhost:3050").replace(/\/$/, "");

async function request(path) {
  const response = await fetch(`${baseUrl}${path}`, { signal: AbortSignal.timeout(5000) });
  let body = null;
  try {
    body = await response.json();
  } catch {
    // Some responses, such as the app shell, are HTML.
  }
  return { response, body };
}

const root = await request("/");
if (!root.response.ok) throw new Error(`GET / returned ${root.response.status}`);

const health = await request("/api/health");
if (![200, 503].includes(health.response.status)) {
  throw new Error(`GET /api/health returned ${health.response.status}`);
}
if (!health.body || typeof health.body.connected !== "boolean") {
  throw new Error("Health response is missing the connected flag");
}

const meetings = await request("/api/meetings");
if (meetings.response.status !== 401) {
  throw new Error(`Unauthenticated GET /api/meetings returned ${meetings.response.status}, expected 401`);
}

console.log(`Smoke check passed for ${baseUrl} (storage: ${health.body.mode}, connected: ${health.body.connected})`);

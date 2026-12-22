import test from "node:test";
import assert from "node:assert/strict";

// Set required env vars before importing modules that read them at call time.
process.env.JWT_SECRET = "test-jwt-secret-for-unit-tests-only";
process.env.AUTH_SECRET = "test-auth-secret-for-unit-tests-only";
process.env.ADMIN_PASSWORD = "test-admin-password";
process.env.USER_PASSWORD = "test-user-password";
process.env.ADMIN_EMAIL = "admin.test@example.local";
process.env.USER_EMAIL = "user.test@example.local";
process.env.ADMIN_NAME = "Test Admin";
process.env.USER_NAME = "Test User";

const { signToken, verifyToken } = await import("../src/lib/auth.js");
const { findUserByCredentials, getPublicUser, findUserById, getUsers } =
  await import("../src/lib/users.js");

test("signToken/verifyToken round-trips payload with env secret", () => {
  const token = signToken({ sub: "u1", role: "admin" });
  const payload = verifyToken(token);
  assert.equal(payload.sub, "u1");
  assert.equal(payload.role, "admin");
});

test("verifyToken rejects tampered token", () => {
  const token = signToken({ sub: "u1", role: "admin" });
  const [body] = token.split(".");
  const tampered = body + ".invalidsig";
  assert.equal(verifyToken(tampered), null);
});

test("verifyToken rejects garbage", () => {
  assert.equal(verifyToken(""), null);
  assert.equal(verifyToken(null), null);
  assert.equal(verifyToken("not-a-token"), null);
});

test("findUserByCredentials uses env-configured credentials", () => {
  const admin = findUserByCredentials("admin.test@example.local", "test-admin-password");
  assert.ok(admin);
  assert.equal(admin.role, "admin");
  assert.equal(admin.id, "u1");

  const user = findUserByCredentials("user.test@example.local", "test-user-password");
  assert.ok(user);
  assert.equal(user.role, "user");

  const bad = findUserByCredentials("admin.test@example.local", "wrong");
  assert.equal(bad, null);
});

test("getPublicUser omits password", () => {
  const admin = findUserByCredentials("admin.test@example.local", "test-admin-password");
  const pub = getPublicUser(admin);
  assert.deepEqual(pub, {
    id: "u1",
    email: "admin.test@example.local",
    name: "Test Admin",
    role: "admin",
  });
  assert.equal("password" in pub, false);
});

test("findUserById returns configured user", () => {
  const u = findUserById("u2");
  assert.ok(u);
  assert.equal(u.email, "user.test@example.local");
});

test("getUsers returns users without exposing secrets in source defaults", () => {
  const users = getUsers();
  assert.equal(users.length, 2);
  // passwords come from env, not hardcoded literals
  assert.equal(users[0].password, process.env.ADMIN_PASSWORD);
  assert.equal(users[1].password, process.env.USER_PASSWORD);
});

test("auth fails closed when JWT secret is missing", async () => {
  const { spawnSync } = await import("node:child_process");
  const code = `
    delete process.env.JWT_SECRET;
    delete process.env.AUTH_SECRET;
    const { signToken } = await import("./src/lib/auth.js");
    try {
      signToken({ sub: "u1" });
      console.log("NO_THROW");
    } catch (e) {
      console.log("THREW:" + e.message.includes("Missing JWT_SECRET"));
    }
  `;
  const r = spawnSync(process.execPath, ["--input-type=module", "-e", code], {
    cwd: process.cwd(),
    env: { ...process.env, JWT_SECRET: "", AUTH_SECRET: "" },
    encoding: "utf8",
  });
  // When env vars are empty string, our code treats them as falsy? "" is falsy.
  // But we also deleted them in-code; ensure we see throw.
  const out = (r.stdout || "") + (r.stderr || "");
  assert.match(out, /THREW:true/);
});

test("users fail closed when password env is missing", async () => {
  const { spawnSync } = await import("node:child_process");
  const code = `
    const mod = await import("./src/lib/users.js");
    try {
      mod.findUserByCredentials("admin@example.test", "x");
      console.log("NO_THROW");
    } catch (e) {
      console.log("THREW:" + e.message.includes("Missing ADMIN_PASSWORD"));
    }
  `;
  const r = spawnSync(process.execPath, ["--input-type=module", "-e", code], {
    cwd: process.cwd(),
    env: { ...process.env, ADMIN_PASSWORD: "", USER_PASSWORD: "" },
    encoding: "utf8",
  });
  const out = (r.stdout || "") + (r.stderr || "");
  assert.match(out, /THREW:true/);
});

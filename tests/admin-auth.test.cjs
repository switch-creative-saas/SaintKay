const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const { NextRequest } = require('next/server');

function load(relativePath) {
  const source = fs.readFileSync(path.join(__dirname, '..', relativePath), 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const module = { exports: {} };
  const resolve = (name) => name.startsWith('@/') ? load(name.slice(2) + '.ts') : require(name);
  new Function('require', 'module', 'exports', compiled)(resolve, module, module.exports);
  return module.exports;
}

test('admin sessions and routes reject forged access and honor login expiry', async () => {
  process.env.ADMIN_PASSWORD = 'test-only-password-not-for-deployment';
  process.env.ADMIN_SESSION_SECRET = 'test-only-session-secret';
  process.env.ADMIN_ROUTE_SLUG = '/sk-test-portal';
  const session = load('lib/admin-session.ts');
  const token = await session.createAdminSession();
  assert.equal(await session.verifyAdminSession(token), true);
  assert.equal(await session.verifyAdminSession(token + 'x'), false);
  assert.equal(await session.verifyAdminSession('forged'), false);
  process.env.ADMIN_PASSWORD = 'changed-test-password';
  assert.equal(await session.verifyAdminSession(token), false);
  const login = load('app/api/admin-login/route.ts');
  const request = (password, rememberMe) => new NextRequest('http://localhost/api/admin-login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password, rememberMe }) });
  assert.equal((await login.POST(request('wrong', true))).status, 401);
  const remembered = await login.POST(request(process.env.ADMIN_PASSWORD, true));
  assert.equal(remembered.status, 204);
  assert.match(remembered.headers.get('set-cookie'), /HttpOnly/i);
  assert.match(remembered.headers.get('set-cookie'), /Max-Age=2592000/i);
  const temporary = await login.POST(request(process.env.ADMIN_PASSWORD, false));
  assert.doesNotMatch(temporary.headers.get('set-cookie'), /Max-Age|Expires=/i);
  const middleware = load('middleware.ts').middleware;
  const denied = await middleware(new NextRequest('http://localhost/sk-test-portal'));
  assert.equal(denied.status, 307);
  assert.match(denied.headers.get('location'), /sk-test-portal\/login/);
  const authenticated = await session.createAdminSession();
  const allowed = await middleware(new NextRequest('http://localhost/sk-test-portal', { headers: { cookie: 'admin_session=' + authenticated } }));
  assert.equal(allowed.status, 200);
  assert.equal((await middleware(new NextRequest('http://localhost/api/admin/people'))).status, 401);
  const logout = load('app/api/admin-logout/route.ts');
  assert.match((await logout.POST(new NextRequest('http://localhost/api/admin-logout', { method: 'POST' }))).headers.get('set-cookie'), /Max-Age=0/i);
});

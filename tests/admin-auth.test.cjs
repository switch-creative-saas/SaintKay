const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const { NextRequest } = require('next/server');
function middleware(user, error = null) {
  const source = ts.transpileModule(fs.readFileSync('middleware.ts','utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const module = { exports: {} };
  const mocks = {
    'next/server': require('next/server'),
    '@supabase/ssr': { createServerClient: (_url,_key,options) => ({ auth: { getUser: async () => {
      options.cookies.setAll([{ name:'refreshed', value:'cookie', options:{ path:'/' } }]);
      return { data:{ user }, error };
    } } }) },
    '@/lib/admin-path': { getAdminPath: () => '/sk-admin-portal' },
    '@/lib/supabase/config': { publicConfig: () => ({ url: 'https://example.supabase.co', key:'public-only' }) },
  };
  new Function('require','module','exports',source)(name=>mocks[name],module,module.exports);
  return module.exports.middleware;
}
test('server guard rejects absent, forged, anonymous and other-user sessions', async () => {
  for (const [user,error] of [[null,null],[{email:'fredrick.akojuru@miva.edu.ng'},new Error('Invalid JWT')],[{email:'other@example.com'},null],[{email:'fredrick.akojuru@miva.edu.ng',is_anonymous:true},null]]) {
    const denied = await middleware(user,error)(new NextRequest('http://localhost/sk-admin-portal'));
    assert.equal(denied.status,307);
    assert.match(denied.headers.get('location'),/login/);
    assert.match(denied.headers.get('cache-control'),/no-store/);
    assert.equal((await middleware(user,error)(new NextRequest('http://localhost/api/admin/data'))).status,401);
  }
});
test('verified admin is admitted and refreshed cookies reach the response', async () => {
  const result = await middleware({email:'fredrick.akojuru@miva.edu.ng',is_anonymous:false})(new NextRequest('http://localhost/sk-admin-portal'));
  assert.equal(result.status,200);
  assert.match(result.headers.get('set-cookie'),/refreshed=cookie/);
  const login = await middleware({email:'fredrick.akojuru@miva.edu.ng'})(new NextRequest('http://localhost/sk-admin-portal/login'));
  assert.equal(login.headers.get('location'),'http://localhost/sk-admin-portal');
});

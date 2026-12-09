const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
function load(file, mocks = {}, extra = {}) {
  const source = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const module = { exports: {} };
  new Function('require', 'module', 'exports', ...Object.keys(extra), source)(
    name => { if (name in mocks) return mocks[name]; throw new Error('Unexpected import: ' + name); },
    module, module.exports, ...Object.values(extra));
  return module.exports;
}
const mapping = load('lib/data-mapping.ts');
test('database mapping preserves fields, array order and nullable dates', () => {
  const person = mapping.fromDatabase('people', { full_name: 'Test', sport_id: 'sport', gallery_photos: ['https://example.com/photo.jpg'], contract_option: 'One year',
    club_history: [{ club_id: 'b', start_date: null, sort_order: 2 }, { club_id: 'a', start_date: '2020-01-01', sort_order: 1 }],
    accomplishments: [{ title: 'Award', year: 2026 }] });
  assert.equal(person.fullName, 'Test');
  assert.equal(person.clubHistory[0].clubId, 'a');
  assert.equal(person.clubHistory[1].startDate, '');
  assert.equal(person.contractOption, 'One year');
  assert.deepEqual(person.galleryPhotos, ['https://example.com/photo.jpg']);
  assert.equal(mapping.toDatabase('people', { currentClubId: '', marketValue: undefined }).current_club_id, null);
});
test('image data URLs are rejected, while public Storage URLs are allowed', () => {
  assert.throws(() => mapping.toDatabase('founder', { photoUrl: 'data:image/png;base64,test' }), /Upload/);
  assert.throws(() => mapping.toDatabase('people', { galleryPhotos: ['data:image/png;base64,test'] }), /Upload/);
  assert.deepEqual(mapping.toDatabase('founder', { photoUrl: 'https://example.com/image.png', bio: 'Biography' }), { photo_url: 'https://example.com/image.png', bio: 'Biography' });
});
test('founder reads are async and map the real database response', async () => {
  const db = { from: table => { assert.equal(table, 'founder'); return { select: () => ({ limit: () => ({ maybeSingle: async () => ({ data: { name: 'Founder', photo_url: 'https://example.com/image.png', bio: 'Bio', credentials: ['First', 'Second'] }, error: null }) }) }) }; } };
  const data = load('lib/data.ts', { './supabase/client': { getSupabase: () => db }, './data-mapping': mapping });
  const founder = await data.getFounder();
  assert.equal(founder.photoUrl, 'https://example.com/image.png');
  assert.deepEqual(founder.credentials, ['First','Second']);
});
test('writes await API errors, preserve cleared values, and never report false success', async () => {
  const data = load('lib/data.ts', { './supabase/client': {}, './data-mapping': mapping }, {
    fetch: async (url, init) => {
      assert.equal(url, '/api/admin/data');
      assert.equal(JSON.parse(init.body).data.marketValue, null);
      return { headers: new Headers({ 'content-type': 'application/json' }), json: async () => ({ ok: false, error: 'Permission denied' }) };
    },
  });
  assert.deepEqual(await data.updatePerson('person-id', { marketValue: undefined }), { ok: false, error: 'Permission denied' });
});

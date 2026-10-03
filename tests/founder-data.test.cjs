const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

function dataStore(initial) {
  let stored = initial;
  let fail = false;
  const events = [];
  const window = {
    localStorage: {
      getItem: () => stored || null,
      setItem: (_, value) => { if (fail) throw new Error('Quota exceeded'); stored = value; },
      removeItem: () => { stored = undefined; },
    },
    dispatchEvent: (event) => { events.push(event.type); },
  };
  const module = { exports: {} };
  const source = ts.transpileModule(fs.readFileSync(require.resolve('../lib/data.ts'), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  class MockEvent { constructor(type) { this.type = type; } }
  vm.runInNewContext(source, { module, exports: module.exports, window, CustomEvent: MockEvent, StorageEvent: MockEvent });
  return { data: module.exports, events, saved: () => JSON.parse(stored), full: () => { fail = true; } };
}

test('founder migration preserves existing records and saves edits with sync events', () => {
  const store = dataStore(JSON.stringify({ schemaVersion: 5, people: [{ id: 'p1', fullName: 'Existing edited athlete' }], applications: [{ id: 'a1', submittedAt: '2026-10-03' }] }));
  const seeded = store.data.getFounder();
  assert.equal(seeded.name, 'Adeyemi Kayode');
  assert.equal(seeded.credentials.length, 3);
  assert.match(seeded.bio, /14EI5RE/);
  assert.equal(store.saved().people.find(p => p.id === 'p1').fullName, 'Existing edited athlete');
  assert.equal(store.saved().applications[0].id, 'a1');
  store.events.length = 0;
  const result = store.data.updateFounder({ name: 'Updated founder', photoUrl: 'data:image/jpeg;base64,test', credentials: ['Edited credential', 'Added credential'], bio: 'Updated biography' });
  assert.equal(result.ok, true);
  assert.equal(store.saved().founder.bio, 'Updated biography');
  assert.deepEqual(store.events, ['saint-kay-data', 'storage']);
  const secondTab = dataStore(JSON.stringify(store.saved()));
  assert.equal(secondTab.data.getFounder().name, 'Updated founder');
  const copy = store.data.getFounder();
  copy.credentials.push('Do not mutate storage');
  assert.equal(store.data.getFounder().credentials.length, 2);
  store.data.updateFounder({ credentials: [] });
  assert.equal(store.data.getFounder().credentials.length, 0);
});

test('failed founder save reports an error and keeps previous saved data', () => {
  const store = dataStore();
  store.data.updateFounder({ name: 'Saved founder' });
  store.full();
  store.events.length = 0;
  const result = store.data.updateFounder({ name: 'Unsaved founder' });
  assert.equal(result.ok, false);
  assert.match(result.error, /storage full/);
  assert.equal(store.data.getFounder().name, 'Saved founder');
  assert.equal(store.events.length, 0);
});

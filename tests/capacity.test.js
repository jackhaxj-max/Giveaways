const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

process.env.JSONBIN_BIN_ID = 'test-bin';
process.env.JSONBIN_MASTER_KEY = 'test-key';
const handler = require('../api/giveaways');
let database = { giveaways: {} };
global.fetch = async (_url, options = {}) => {
  if (options.method === 'PUT') database = JSON.parse(options.body);
  return { ok: true, json: async () => ({ record: structuredClone(database) }) };
};
async function request(body, query) {
  const res = { headers: {}, setHeader(k, v) { this.headers[k] = v; }, status(s) { this.code = s; return this; }, json(data) { this.data = data; return this; } };
  await handler({ method: query ? 'GET' : 'POST', query, body, headers: {} }, res);
  return res;
}
const createBody = { action: 'create', name: 'Test', url: 'https://example.com/reward', password: 'win', probability: 100, expiresInDays: 1 };

test('capacity creation, validation, and finite limit', async () => {
  database = { giveaways: {} };
  for (const capacity of [10, 20, 50, 100, 37, 1, 1000000, 'unlimited']) {
    const res = await request({ ...createBody, capacity });
    assert.equal(res.code, 201);
    assert.equal(database.giveaways[res.data.id].capacity, capacity);
  }
  for (const capacity of ['', null, true, 0, -1, 1.5, 1000001, '1.5', 'custom', 'Infinity']) {
    assert.equal((await request({ ...createBody, capacity })).code, 400, String(capacity));
  }
  const created = await request({ ...createBody, capacity: 1 });
  assert.equal((await request({ action: 'check', id: created.data.id, password: 'win' })).data.status, 'win');
  assert.equal((await request({ action: 'check', id: created.data.id, password: 'win' })).data.status, 'full');
});

test('unlimited winners and admin transitions preserve or reset stats', async () => {
  database = { giveaways: {} };
  const created = await request({ ...createBody, capacity: 'unlimited' });
  const { id, adminId } = created.data;
  database.giveaways[id].winners = 1000000;
  for (let i = 0; i < 3; i++) assert.equal((await request({ action: 'check', id, password: 'win' })).data.status, 'win');
  assert.equal((await request(null, { a: adminId })).data.capacity, 'unlimited');
  assert.equal((await request({ action: 'admin-save', adminId, capacity: 1000000 })).code, 400);
  const reset = await request({ action: 'admin-save', adminId, capacity: 10, url: 'https://example.com/new' });
  assert.equal(reset.code, 200); assert.equal(reset.data.statsReset, true);
  assert.equal(database.giveaways[id].winners, 0);
  assert.equal((await request({ action: 'admin-save', adminId, capacity: 'unlimited' })).data.statsReset, false);
  assert.equal((await request({ action: 'admin-save', adminId })).data.capacity, 'unlimited');
  assert.equal((await request({ action: 'admin-save', adminId, capacity: 37 })).data.capacity, 37);
});

test('creator and admin capacity controls support presets, required custom and unlimited', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  for (const prefix of ['g', 's']) {
    const select = html.match(new RegExp(`<select id="${prefix}-cap"[\\s\\S]*?</select>`))[0];
    for (const value of ['10', '20', '50', '100', 'custom', 'unlimited']) assert.match(select, new RegExp(`value="${value}"`));
    assert.match(html, new RegExp(`id="${prefix}-cap-custom" min="1" max="1000000" step="1" disabled`));
  }
  const script = html.match(/<script>\s*([\s\S]*?)<\/script>\s*<\/body>/)[1];
  const helper = script.slice(script.indexOf('function toggleCustomCapacity'), script.indexOf('// ============ CREATOR'));
  const elements = {};
  for (const prefix of ['g', 's']) {
    elements[prefix + '-cap'] = { value: '50' };
    elements[prefix + '-cap-custom'] = { value: '', classList: { toggle(_name, hidden) { this.hidden = hidden; } } };
  }
  const context = vm.createContext({ $: id => elements[id] });
  vm.runInContext(helper, context);
  for (const prefix of ['g', 's']) {
    context.setCapacity(prefix, 37);
    assert.equal(elements[prefix + '-cap'].value, 'custom');
    assert.equal(elements[prefix + '-cap-custom'].required, true);
    assert.equal(elements[prefix + '-cap-custom'].disabled, false);
    assert.equal(context.capacityValue(prefix), 37);
    context.setCapacity(prefix, 'unlimited');
    assert.equal(elements[prefix + '-cap-custom'].required, false);
    assert.equal(elements[prefix + '-cap-custom'].disabled, true);
    assert.equal(context.capacityValue(prefix), 'unlimited');
    context.setCapacity(prefix, 20);
    assert.equal(context.capacityValue(prefix), 20);
  }
  assert.match(script, /s-cap-custom'\)\.reportValidity\(\)/);
  assert.match(script, /data\.capacity === 'unlimited' \? 'Unlimited'/);
});

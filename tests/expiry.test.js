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
const base = { action: 'create', name: 'Test', url: 'https://example.com/reward', password: 'win', capacity: 20, probability: 100 };
const day = 86400000;

test('expiry presets, custom values, unlimited and invalid durations', async () => {
  database = { giveaways: {} };
  for (const duration of [1, 3, 10, 25, 36500, 'unlimited']) {
    const before = Date.now();
    const res = await request({ ...base, expiresInDays: duration });
    assert.equal(res.code, 201);
    const giveaway = database.giveaways[res.data.id];
    assert.equal(giveaway.durationDays, duration);
    if (duration === 'unlimited') assert.equal(giveaway.expiresAt, null);
    else assert.ok(Date.parse(giveaway.expiresAt) >= before + duration * day);
  }
  for (const duration of ['', null, true, 0, -1, 1.5, 36501, '1.5', 'custom', 'Infinity']) {
    assert.equal((await request({ ...base, expiresInDays: duration })).code, 400, String(duration));
  }
});

test('unlimited links remain accessible, expired and malformed links do not', async () => {
  database = { giveaways: {} };
  const unlimited = await request({ ...base, expiresInDays: 'unlimited' });
  const { id } = unlimited.data;
  assert.equal((await request(null, { g: id })).code, 200);
  assert.equal((await request({ action: 'check', id, password: 'win' })).data.status, 'win');
  database.giveaways[id].createdAt = '2000-01-01T00:00:00.000Z';
  await request({ ...base, expiresInDays: 1 });
  assert.ok(database.giveaways[id]); // cleanup must not remove unlimited giveaways
  const finite = await request({ ...base, expiresInDays: 1 });
  const finiteId = finite.data.id;
  database.giveaways[finiteId].expiresAt = new Date(Date.now() - day).toISOString();
  assert.equal((await request(null, { g: finiteId })).code, 410);
  assert.equal((await request({ action: 'check', id: finiteId, password: 'win' })).data.status, 'expired');
  database.giveaways[finiteId].expiresAt = null;
  assert.equal((await request(null, { g: finiteId })).code, 410);
});

test('admin changes expiry without resetting stats and restart retains duration', async () => {
  database = { giveaways: {} };
  const created = await request({ ...base, expiresInDays: 3 });
  const { id, adminId } = created.data;
  database.giveaways[id].winners = 2;
  const previousExpiry = database.giveaways[id].expiresAt;
  assert.equal((await request({ action: 'admin-save', adminId, capacity: 50, expiresInDays: 3 })).code, 200);
  assert.equal(database.giveaways[id].expiresAt, previousExpiry);
  const saved = await request({ action: 'admin-save', adminId, expiresInDays: 'unlimited' });
  assert.equal(saved.data.statsReset, false);
  assert.equal(database.giveaways[id].winners, 2);
  assert.equal((await request(null, { a: adminId })).data.durationDays, 'unlimited');
  assert.equal(database.giveaways[id].expiresAt, null);
  await request({ action: 'restart', adminId });
  assert.equal(database.giveaways[id].expiresAt, null);
  assert.equal(database.giveaways[id].durationDays, 'unlimited');
  const before = Date.now();
  await request({ action: 'admin-save', adminId, expiresInDays: 37 });
  assert.ok(Date.parse(database.giveaways[id].expiresAt) >= before + 37 * day);
  assert.equal((await request({ action: 'admin-save', adminId, expiresInDays: '' })).code, 400);
  await request({ action: 'restart', adminId });
  assert.equal(database.giveaways[id].durationDays, 37);
  assert.ok(Date.parse(database.giveaways[id].expiresAt) >= before + 37 * day);
});

test('legacy giveaways without duration use their original expiry period', async () => {
  database = { giveaways: {} };
  const created = await request({ ...base, expiresInDays: 7 });
  const { id, adminId } = created.data;
  delete database.giveaways[id].durationDays;
  const previousExpiry = database.giveaways[id].expiresAt;
  assert.equal((await request(null, { a: adminId })).data.durationDays, 7);
  await request({ action: 'admin-save', adminId, expiresInDays: 7 });
  assert.equal(database.giveaways[id].expiresAt, previousExpiry);
  await request({ action: 'restart', adminId });
  assert.equal(database.giveaways[id].durationDays, 7);
});

test('expiry controls expose presets, required custom input and unlimited', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  for (const prefix of ['g', 's']) {
    const select = html.match(new RegExp(`<select id="${prefix}-exp"[\\s\\S]*?</select>`))[0];
    for (const value of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'custom', 'unlimited']) assert.match(select, new RegExp(`value="${value}"`));
    assert.match(html, new RegExp(`id="${prefix}-exp-custom" min="1" max="36500" step="1" disabled`));
  }
  const script = html.match(/<script>\s*([\s\S]*?)<\/script>\s*<\/body>/)[1];
  const helper = script.slice(script.indexOf('function toggleCustomExpiry'), script.indexOf('// ============ CREATOR'));
  const elements = {};
  for (const prefix of ['g', 's']) {
    elements[prefix + '-exp'] = { value: '3' };
    elements[prefix + '-exp-custom'] = { value: '', classList: { toggle(_name, hidden) { this.hidden = hidden; } } };
  }
  const context = vm.createContext({ $: id => elements[id] });
  vm.runInContext(helper, context);
  for (const prefix of ['g', 's']) {
    context.setExpiry(prefix, 15);
    assert.equal(elements[prefix + '-exp'].value, 'custom');
    assert.equal(elements[prefix + '-exp-custom'].required, true);
    assert.equal(elements[prefix + '-exp-custom'].disabled, false);
    assert.equal(context.expiryValue(prefix), 15);
    context.setExpiry(prefix, 'unlimited');
    assert.equal(elements[prefix + '-exp-custom'].required, false);
    assert.equal(elements[prefix + '-exp-custom'].disabled, true);
    assert.equal(context.expiryValue(prefix), 'unlimited');
    context.setExpiry(prefix, 10);
    assert.equal(context.expiryValue(prefix), 10);
  }
  assert.match(script, /s-exp-custom'\)\.reportValidity\(\)/);
});

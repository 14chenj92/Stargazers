const test = require('node:test');
const assert = require('node:assert');
const mongoose = require('mongoose');
const { ApolloServer } = require('@apollo/server');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { typeDefs, resolvers } = require('../schemas');
const { Entry, User } = require('../models');
const { ensureDemo, seedDemo } = require('../seeders/demo');

// A throwaway local database. Nothing here reads the real connection settings.
let database;
let ana;
let ben;
let demo;
const apollo = new ApolloServer({ typeDefs, resolvers });

const run = async (query, variables, user) => {
  const { body } = await apollo.executeOperation({ query, variables }, { contextValue: { user } });
  const { data, errors } = body.singleResult;
  return { data, error: errors && errors[0] };
};

const input = (changes) => ({
  constellation: 'ori',
  observedAt: '2026-01-25T21:00:00-08:00',
  place: 'San Francisco',
  latitude: 37.7749,
  longitude: -122.4194,
  conditions: 'CLEAR',
  equipment: 'EYE',
  notes: 'Clear night',
  ...changes,
});

const FIELDS = '_id constellation observedAt place notes sky { altitude direction visibility moonPhase moonIllumination }';
const ADD = `mutation ($input: EntryInput!) { addEntry(input: $input) { ${FIELDS} } }`;
const UPDATE = `mutation ($id: ID!, $input: EntryInput!) { updateEntry(id: $id, input: $input) { ${FIELDS} } }`;
const REMOVE = 'mutation ($id: ID!) { removeEntry(id: $id) { _id } }';
const LIST = `query ($limit: Int, $offset: Int) { myEntries(limit: $limit, offset: $offset) { ${FIELDS} } }`;
const STATS = '{ logStats { total found mostSeen { constellation count } byMonth { month count } } }';

const add = async (changes, user = ana) => {
  const { data, error } = await run(ADD, { input: input(changes) }, user);
  assert.ifError(error);
  return data.addEntry;
};

const account = async (username, extra) => {
  const { _id } = await User.create({ username, email: `${username}@example.com`, password: 'secret1', ...extra });
  return { _id: String(_id), username };
};

test.before(async () => {
  database = await MongoMemoryServer.create();
  await mongoose.connect(database.getUri());
  await apollo.start();
  ana = await account('ana');
  ben = await account('ben');
  demo = await account('demo', { readOnly: true });
});

test.after(async () => {
  await apollo.stop();
  await mongoose.disconnect();
  await database.stop();
});

test.beforeEach(() => Entry.deleteMany({}));

test('adding an entry fills in the sky', async () => {
  const entry = await add();
  assert.strictEqual(entry.observedAt, '2026-01-26T05:00:00.000Z');
  assert.strictEqual(entry.sky.visibility, 'UP');
  assert.strictEqual(entry.sky.direction, 'S');
  assert.ok(entry.sky.moonPhase);
});

test('the client cannot supply its own sky or owner', async () => {
  for (const extra of [{ sky: { altitude: 90 } }, { user: ben._id }]) {
    const { error } = await run(ADD, { input: input(extra) }, ana);
    assert.ok(error);
  }
  assert.strictEqual(await Entry.countDocuments(), 0);
});

test('everything private needs a login', async () => {
  const { _id } = await add();
  for (const [query, variables] of [[ADD, { input: input() }], [UPDATE, { id: _id, input: input() }], [REMOVE, { id: _id }], [LIST], [STATS]]) {
    const { error } = await run(query, variables);
    assert.strictEqual(error.extensions.code, 'UNAUTHENTICATED');
  }
});

test("people can't see, change or delete each other's entries", async () => {
  const { _id } = await add();
  assert.deepStrictEqual((await run(LIST, {}, ben)).data.myEntries, []);
  assert.strictEqual((await run(STATS, {}, ben)).data.logStats.total, 0);
  const update = await run(UPDATE, { id: _id, input: input({ notes: 'hacked' }) }, ben);
  const remove = await run(REMOVE, { id: _id }, ben);
  assert.strictEqual(update.error.message, 'That entry was not found.');
  assert.strictEqual(remove.error.message, 'That entry was not found.');
  assert.strictEqual((await Entry.findById(_id)).notes, 'Clear night');
});

test('the demo account can look but not write', async () => {
  await Entry.create({ ...input({ observedAt: new Date('2026-01-26T05:00Z') }), user: demo._id, sky: { altitude: 50, direction: 'S', visibility: 'UP', moonPhase: 'First Quarter', moonFraction: 0.25, moonIllumination: 50 } });
  const { data } = await run(LIST, {}, demo);
  assert.strictEqual(data.myEntries.length, 1);
  const { _id } = data.myEntries[0];
  for (const [query, variables] of [[ADD, { input: input() }], [UPDATE, { id: _id, input: input() }], [REMOVE, { id: _id }]]) {
    assert.strictEqual((await run(query, variables, demo)).error.extensions.code, 'FORBIDDEN');
  }
  assert.strictEqual(await Entry.countDocuments(), 1);
});

test('a deleted account cannot write with its old token', async () => {
  const gone = { _id: String(new mongoose.Types.ObjectId()), username: 'gone' };
  assert.strictEqual((await run(ADD, { input: input() }, gone)).error.extensions.code, 'UNAUTHENTICATED');
});

test('editing recalculates the sky', async () => {
  const { _id } = await add();
  const { data, error } = await run(UPDATE, { id: _id, input: input({ constellation: 'cru', notes: ' moved ' }) }, ana);
  assert.ifError(error);
  assert.strictEqual(data.updateEntry.sky.visibility, 'BELOW_HORIZON');
  assert.strictEqual(data.updateEntry.notes, 'moved');
});

test('deleting removes only that entry', async () => {
  const first = await add();
  await add({ constellation: 'tau' });
  assert.ifError((await run(REMOVE, { id: first._id }, ana)).error);
  assert.deepStrictEqual((await run(LIST, {}, ana)).data.myEntries.map((e) => e.constellation), ['tau']);
});

test('bad input is refused with a clear message', async () => {
  const cases = [
    [{ constellation: 'xyz' }, /88 constellations/],
    [{ constellation: 'constructor' }, /88 constellations/],
    [{ observedAt: 'yesterday' }, /valid date/],
    [{ observedAt: '2026-01-25T21:00:00' }, /valid date/],
    [{ observedAt: new Date(Date.now() + 3600000).toISOString() }, /haven't seen/],
    [{ observedAt: '1850-01-01T00:00:00Z' }, /too far/],
    [{ latitude: 91 }, /off the map/],
    [{ longitude: -181 }, /off the map/],
    [{ place: '   ' }, /Place/],
    [{ place: 'x'.repeat(81) }, /Place/],
    [{ notes: 'x'.repeat(501) }, /Notes/],
    [{ conditions: 'SNOW' }, /Conditions/],
  ];
  for (const [change, message] of cases) {
    const { error } = await run(ADD, { input: input(change) }, ana);
    assert.match(error.message, message);
  }
  for (const query of [UPDATE, REMOVE]) {
    const { error } = await run(query, { id: 'not-an-id', input: input() }, ana);
    if (query === REMOVE) assert.ok(error);
    else assert.match(error.message, /not found/);
  }
  assert.strictEqual(await Entry.countDocuments(), 0);
});

test('entries come newest first, in pages', async () => {
  for (const day of ['05', '20', '12']) await add({ observedAt: `2026-01-${day}T21:00:00-08:00` });
  const days = async (variables) => (await run(LIST, variables, ana)).data.myEntries.map((e) => e.observedAt.slice(8, 10));
  assert.deepStrictEqual(await days({}), ['21', '13', '06']);
  assert.deepStrictEqual(await days({ limit: 1, offset: 1 }), ['13']);
  assert.deepStrictEqual(await days({ limit: -5, offset: -5 }), ['21']);
});

test('stats are counted by the database', async () => {
  const empty = (await run(STATS, {}, ana)).data.logStats;
  assert.deepStrictEqual({ ...empty }, { total: 0, found: [], mostSeen: null, byMonth: [] });
  await add({ constellation: 'tau', observedAt: '2026-02-10T20:00:00-08:00' });
  await add();
  await add({ observedAt: '2026-01-10T21:00:00-08:00' });
  await add({ constellation: 'leo' }, ben);
  const stats = JSON.parse(JSON.stringify((await run(STATS, {}, ana)).data.logStats));
  assert.deepStrictEqual(stats, {
    total: 3,
    found: ['ori', 'tau'],
    mostSeen: { constellation: 'ori', count: 2 },
    byMonth: [{ month: '2026-01', count: 2 }, { month: '2026-02', count: 1 }],
  });
});

test('anyone can check whether a constellation was up', async () => {
  const query = 'query ($c: String!, $t: String!) { skyCheck(constellation: $c, observedAt: $t, latitude: 37.77, longitude: -122.42) { visibility } }';
  const { data } = await run(query, { c: 'ori', t: '2026-07-15T12:00:00-07:00' });
  assert.strictEqual(data.skyCheck.visibility, 'DAYLIGHT');
});

test('accounts and passwords cannot be listed or read', async () => {
  for (const query of ['{ users { username } }', '{ user(username: "ana") { email } }', '{ me { password } }']) {
    assert.match((await run(query, {}, ana)).error.message, /Cannot query field/);
  }
  const { data } = await run('{ me { username readOnly } }', {}, demo);
  assert.deepStrictEqual({ ...data.me }, { username: 'demo', readOnly: true });
});

test('only sightings that were possible count as found', async () => {
  await add({ constellation: 'cru' }); // never rises in San Francisco
  await add({ observedAt: '2026-01-25T14:00:00-08:00' }); // daylight
  let { found, total } = (await run(STATS, {}, ana)).data.logStats;
  assert.deepStrictEqual([found, total], [[], 2]);
  await add(); // Orion again, at night
  ({ found, total } = (await run(STATS, {}, ana)).data.logStats);
  assert.deepStrictEqual([found, total], [['ori'], 3]);
});

const DEMO = 'mutation { demoLogin { token user { username readOnly } } }';

test('the demo seed is safe to repeat and leaves everyone else alone', async () => {
  await User.deleteMany({ readOnly: true });
  assert.ok((await run(DEMO)).error);
  await add();
  await seedDemo();
  const { _id } = await seedDemo();
  assert.strictEqual(await User.countDocuments({ readOnly: true }), 1);
  assert.strictEqual(await Entry.countDocuments({ user: _id }), 20);
  assert.strictEqual(await Entry.countDocuments({ user: ana._id }), 1);
});

test('every demo sighting was really possible', async () => {
  await User.deleteMany({ readOnly: true });
  const { _id } = await seedDemo();
  const entries = await Entry.find({ user: _id });
  entries.forEach(({ constellation, observedAt, sky }) => {
    assert.ok(['UP', 'LOW'].includes(sky.visibility), `${constellation} ${observedAt.toISOString()} ${sky.visibility}`);
  });
  const { found } = (await run(STATS, {}, { _id: String(_id) })).data.logStats;
  assert.strictEqual(found.length, 19);
});

test('demoLogin opens an account that cannot write', async () => {
  await User.deleteMany({ readOnly: true });
  const { _id } = await seedDemo();
  const { data } = await run(DEMO);
  assert.strictEqual(data.demoLogin.user.readOnly, true);
  const { error } = await run(ADD, { input: input() }, { _id: String(_id), readOnly: false });
  assert.strictEqual(error.extensions.code, 'FORBIDDEN');
});

test('startup adds the demo once and then leaves it alone', async () => {
  await User.deleteMany({ readOnly: true });
  await ensureDemo();
  const first = await User.findOne({ readOnly: true });
  const ids = (await Entry.find({ user: first._id })).map(({ _id }) => String(_id));
  await ensureDemo();
  assert.strictEqual(await User.countDocuments({ readOnly: true }), 1);
  assert.deepStrictEqual((await Entry.find({ user: first._id })).map(({ _id }) => String(_id)), ids);
});

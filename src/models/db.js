const fs = require('fs/promises');
const path = require('path');
const { createHash, randomUUID } = require('crypto');
const { createRxDatabase } = require('rxdb');
const { getRxStorageMemory } = require('rxdb/plugins/storage-memory');
const { wrappedValidateAjvStorage } = require('rxdb/plugins/validate-ajv');
const { userSchema, deviceSchema } = require('./collections');

const DATA_DIR = path.join(__dirname, '../../data');
const SNAPSHOT_FILE = path.join(DATA_DIR, 'snapshot.json');

async function hashFunction(input) {
  if (input instanceof ArrayBuffer) input = Buffer.from(input);
  if (typeof Blob !== 'undefined' && input instanceof Blob) input = Buffer.from(await input.arrayBuffer());
  if (!Buffer.isBuffer(input)) input = Buffer.from(String(input));
  return createHash('sha256').update(input).digest('hex');
}

async function loadSnapshot() {
  try {
    const raw = await fs.readFile(SNAPSHOT_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') return { users: [], devices: [] };
    throw err;
  }
}

async function persistData(db) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const users = (await db.users.find().exec()).map(d => d.toJSON());
  const devices = (await db.devices.find().exec()).map(d => d.toJSON());
  await fs.writeFile(SNAPSHOT_FILE, JSON.stringify({ users, devices }, null, 2), 'utf8');
}

async function initDatabase() {
  const storage = wrappedValidateAjvStorage({ storage: getRxStorageMemory() });
  const db = await createRxDatabase({
    name: 'tp6-rxdb',
    storage,
    eventReduce: true,
    multiInstance: false,
    hashFunction
  });

  await db.addCollections({
    users: { schema: userSchema },
    devices: { schema: deviceSchema }
  });

  const snapshot = await loadSnapshot();
  if (snapshot.users.length) await db.users.bulkInsert(snapshot.users);
  if (snapshot.devices.length) await db.devices.bulkInsert(snapshot.devices);

  return { db, users: db.users, devices: db.devices, persistData: () => persistData(db), createId: randomUUID };
}

module.exports = initDatabase();
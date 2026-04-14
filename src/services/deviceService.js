const dbPromise = require('../models/db');

async function getAllDevices(userId = null) {
  const { devices } = await dbPromise;
  const selector = userId ? { selector: { userId } } : {};
  return (await devices.find(selector).exec()).map(d => d.toJSON());
}

async function getDeviceById(id) {
  const { devices } = await dbPromise;
  const doc = await devices.findOne(id).exec();
  return doc ? doc.toJSON() : null;
}

async function createDevice({ userId, name, type, serialNumber, status }) {
  const { users, devices, persistData, createId } = await dbPromise;
  
  // Validation: le device ne peut exister sans utilisateur
  const userExists = await users.findOne(userId).exec();
  if (!userExists) throw new Error('Utilisateur introuvable. Un device doit appartenir à un utilisateur.');

  const inserted = await devices.insert({ id: createId(), userId, name, type, serialNumber, status });
  await persistData();
  return inserted.toJSON();
}

async function updateDevice(id, { name, type, serialNumber, status }) {
  const { devices, persistData } = await dbPromise;
  const doc = await devices.findOne(id).exec();
  if (!doc) throw new Error('Device non trouvé');

  const updated = await doc.incrementalPatch({ name, type, serialNumber, status });
  await persistData();
  return updated.toJSON();
}

async function deleteDevice(id) {
  const { devices, persistData } = await dbPromise;
  const doc = await devices.findOne(id).exec();
  if (!doc) return false;

  await doc.remove();
  await persistData();
  return true;
}

module.exports = { getAllDevices, getDeviceById, createDevice, updateDevice, deleteDevice };
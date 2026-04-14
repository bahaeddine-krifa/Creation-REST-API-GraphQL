const dbPromise = require('../models/db');

async function getAllUsers() {
  const { users } = await dbPromise;
  return (await users.find().exec()).map(d => d.toJSON());
}

async function getUserById(id) {
  const { users } = await dbPromise;
  const doc = await users.findOne(id).exec();
  return doc ? doc.toJSON() : null;
}

async function createUser({ name, email, password }) {
  const { users, persistData, createId } = await dbPromise;
  const conflict = await users.findOne({ selector: { email } }).exec();
  if (conflict) throw new Error('Email déjà utilisé');

  const inserted = await users.insert({ id: createId(), name, email, password });
  await persistData();
  return inserted.toJSON();
}

async function updateUser(id, { name, email, password }) {
  const { users, persistData } = await dbPromise;
  const doc = await users.findOne(id).exec();
  if (!doc) throw new Error('Utilisateur non trouvé');

  const conflict = await users.findOne({ selector: { email } }).exec();
  if (conflict && conflict.primary !== id) throw new Error('Email déjà utilisé');

  const updated = await doc.incrementalPatch({ name, email, password });
  await persistData();
  return updated.toJSON();
}

async function deleteUser(id) {
  const { users, devices, persistData } = await dbPromise;
  const doc = await users.findOne(id).exec();
  if (!doc) return false;

  // Suppression en cascade des devices liés
  const userDevices = await devices.find({ selector: { userId: id } }).exec();
  await Promise.all(userDevices.map(d => d.remove()));

  await doc.remove();
  await persistData();
  return true;
}

module.exports = { getAllUsers, getUserById, createUser, updateUser, deleteUser };
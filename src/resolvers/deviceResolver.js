const deviceService = require('../services/deviceService');

module.exports = {
  device: async (_, { id }) => deviceService.getDeviceById(id),
  devices: async (_, { userId }) => deviceService.getAllDevices(userId),
  addDevice: async (_, args) => deviceService.createDevice(args),
  updateDevice: async (_, { id, ...rest }) => deviceService.updateDevice(id, rest),
  deleteUser: async (_, { id }) => deviceService.deleteDevice(id)
};
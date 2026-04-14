// src/resolvers/userResolver.js
const userService = require('../services/userService');
const dbPromise = require('../models/db');

module.exports = {
  user: async (_, { id }) => userService.getUserById(id),
  users: async () => userService.getAllUsers(),
  addUser: async (_, args) => userService.createUser(args),
  updateUser: async (_, { id, ...rest }) => userService.updateUser(id, rest),
  deleteUser: async (_, { id }) => userService.deleteUser(id),
  
  // Résolveur pour le champ devices du type User
  User: {
    devices: async (parent) => {
      try {
        const { devices } = await dbPromise;
        const userDevices = await devices.find({ 
          selector: { userId: parent.id } 
        }).exec();
        
        // Retourner un tableau vide si aucun device trouvé
        if (!userDevices || userDevices.length === 0) {
          return [];
        }
        
        return userDevices.map(d => d.toJSON());
      } catch (error) {
        console.error(`Error fetching devices for user ${parent.id}:`, error);
        return []; // Retourner tableau vide en cas d'erreur
      }
    }
  }
};
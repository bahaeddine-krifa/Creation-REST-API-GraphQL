const express = require('express');
const router = express.Router();
const deviceService = require('../services/deviceService');

router.get('/', async (req, res) => {
  try {
    res.json(await deviceService.getAllDevices(req.query.userId));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const device = await deviceService.getDeviceById(req.params.id);
    if (!device) return res.status(404).json({ error: 'Device non trouvé' });
    res.json(device);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const created = await deviceService.createDevice(req.body);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const updated = await deviceService.updateDevice(req.params.id, req.body);
    res.json(updated);
  } catch (err) {
    res.status(err.message.includes('non trouvé') ? 404 : 400).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deleted = await deviceService.deleteDevice(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Device non trouvé' });
    res.json({ message: 'Device supprimé' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
const express = require('express');
const router = express.Router();
const { getStorage } = require('../storage');
const { GAME_STATUS } = require('../config/constants');

// GET /api/rooms - Listar salas disponibles
router.get('/', async (req, res) => {
  try {
    const storage = getStorage();
    const rooms = await storage.getRoomsByStatus(GAME_STATUS.WAITING);
    const publicRooms = rooms.map(room => ({
      id: room.id,
      name: room.name,
      playerCount: room.players.size,
      maxPlayers: room.maxPlayers
    }));
    res.json({ success: true, rooms: publicRooms });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/rooms/:id - Obtener info de sala
router.get('/:id', async (req, res) => {
  try {
    const storage = getStorage();
    const room = await storage.getRoom(req.params.id);
    if (!room) {
      return res.status(404).json({ success: false, error: 'Room not found' });
    }
    res.json({ success: true, room: room.toJSON() });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/rooms/:id/exists - Verificar si sala existe
router.get('/:id/exists', async (req, res) => {
  try {
    const storage = getStorage();
    const room = await storage.getRoom(req.params.id);
    res.json({ exists: !!room });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;

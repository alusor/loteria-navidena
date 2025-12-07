const express = require('express');
const router = express.Router();
const { getStorage } = require('../storage');

// GET /api/cards - Obtener todas las cartas
router.get('/', async (req, res) => {
  try {
    const storage = getStorage();
    const cards = await storage.getAllCards();
    res.json({ success: true, cards: cards.map(c => c.toJSON()) });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/cards/:id - Obtener una carta
router.get('/:id', async (req, res) => {
  try {
    const storage = getStorage();
    const card = await storage.getCard(parseInt(req.params.id));
    if (!card) {
      return res.status(404).json({ success: false, error: 'Card not found' });
    }
    res.json({ success: true, card: card.toJSON() });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;

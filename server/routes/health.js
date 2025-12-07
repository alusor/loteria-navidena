const express = require('express');
const router = express.Router();
const { getStorage } = require('../storage');

// GET /api/health - Health check
router.get('/', async (req, res) => {
  try {
    const storage = getStorage();
    const healthInfo = await storage.healthCheck();

    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      storage: healthInfo
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      error: error.message
    });
  }
});

module.exports = router;

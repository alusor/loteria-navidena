const express = require('express');
const router = express.Router();

const cardsRoutes = require('./cards');
const roomsRoutes = require('./rooms');
const healthRoutes = require('./health');

router.use('/api/cards', cardsRoutes);
router.use('/api/rooms', roomsRoutes);
router.use('/api/health', healthRoutes);

module.exports = router;

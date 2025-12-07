const playerHandlers = require('./handlers/playerHandlers');
const roomHandlers = require('./handlers/roomHandlers');
const gameHandlers = require('./handlers/gameHandlers');

function setupSocket(io) {
  io.on('connection', (socket) => {
    console.log(`[Socket] Client connected: ${socket.id}`);

    // Enviar confirmacion de conexion
    socket.emit('connection:success', {
      socketId: socket.id,
      timestamp: new Date().toISOString()
    });

    // Registrar handlers
    playerHandlers(io, socket);
    roomHandlers(io, socket);
    gameHandlers(io, socket);
  });
}

module.exports = setupSocket;

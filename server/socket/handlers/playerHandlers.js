const crypto = require('crypto');
const { getStorage } = require('../../storage');
const Player = require('../../models/Player');

module.exports = (io, socket) => {
  const storage = getStorage();

  // Jugador se une al servidor
  socket.on('player:join', async (data, callback) => {
    try {
      const { name } = data;

      if (!name || name.trim().length < 2) {
        return callback({ success: false, error: 'INVALID_NAME' });
      }

      const player = new Player({
        id: crypto.randomUUID(),
        socketId: socket.id,
        name: name.trim()
      });

      await storage.createPlayer(player);

      callback({
        success: true,
        player: player.toJSON()
      });

      console.log(`[Player] ${player.name} joined (${player.id})`);
    } catch (error) {
      console.error('[Player] Error joining:', error);
      callback({ success: false, error: 'SERVER_ERROR' });
    }
  });

  // Jugador se desconecta
  socket.on('disconnect', async () => {
    try {
      const player = await storage.getPlayerBySocketId(socket.id);
      if (!player) return;

      console.log(`[Player] ${player.name} disconnected`);

      // Si esta en una sala, removerlo
      if (player.roomId) {
        const room = await storage.getRoom(player.roomId);
        if (room) {
          const result = room.removePlayer(player.id);

          // Notificar a otros jugadores
          socket.to(room.id).emit('room:player-left', {
            playerId: player.id,
            playerName: player.name,
            newHostId: result.newHostId,
            room: room.toJSON()
          });

          // Si la sala queda vacia, eliminarla
          if (room.players.size === 0) {
            await storage.deleteRoom(room.id);
            console.log(`[Room] ${room.id} deleted (empty)`);
          }
        }
      }

      await storage.deletePlayer(player.id);
    } catch (error) {
      console.error('[Player] Error on disconnect:', error);
    }
  });

  // Cambiar estado ready
  socket.on('player:ready', async (data, callback) => {
    try {
      const { isReady } = data;
      const player = await storage.getPlayerBySocketId(socket.id);

      if (!player || !player.roomId) {
        return callback({ success: false, error: 'NOT_IN_ROOM' });
      }

      player.isReady = isReady;

      const room = await storage.getRoom(player.roomId);
      if (room) {
        io.to(room.id).emit('player:ready-changed', {
          playerId: player.id,
          isReady: player.isReady,
          canStart: room.canStart()
        });
      }

      callback({ success: true, isReady: player.isReady });
    } catch (error) {
      console.error('[Player] Error setting ready:', error);
      callback({ success: false, error: 'SERVER_ERROR' });
    }
  });
};

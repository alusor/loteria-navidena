const { getStorage } = require('../../storage');
const GameRoom = require('../../models/GameRoom');
const { generateRoomCode } = require('../../utils/shuffle');
const { ROOM_SETTINGS } = require('../../config/constants');

module.exports = (io, socket) => {
  const storage = getStorage();

  // Crear sala
  socket.on('room:create', async (data, callback) => {
    try {
      const { roomName, maxPlayers, winPattern } = data;
      const player = await storage.getPlayerBySocketId(socket.id);

      if (!player) {
        return callback({ success: false, error: 'PLAYER_NOT_FOUND' });
      }

      // Verificar que no este ya en una sala
      if (player.roomId) {
        return callback({ success: false, error: 'ALREADY_IN_ROOM' });
      }

      const roomId = generateRoomCode(ROOM_SETTINGS.ROOM_CODE_LENGTH);
      const room = new GameRoom({
        id: roomId,
        name: roomName || `Sala de ${player.name}`,
        hostId: player.id,
        maxPlayers: maxPlayers || ROOM_SETTINGS.DEFAULT_MAX_PLAYERS,
        winPattern: winPattern || 'ANY_LINE'
      });

      room.addPlayer(player);
      await storage.createRoom(room);

      socket.join(roomId);

      callback({ success: true, room: room.toJSON() });

      console.log(`[Room] ${roomId} created by ${player.name}`);
    } catch (error) {
      console.error('[Room] Error creating:', error);
      callback({ success: false, error: 'SERVER_ERROR' });
    }
  });

  // Unirse a sala
  socket.on('room:join', async (data, callback) => {
    try {
      const { roomId } = data;
      const player = await storage.getPlayerBySocketId(socket.id);

      if (!player) {
        return callback({ success: false, error: 'PLAYER_NOT_FOUND' });
      }

      if (player.roomId) {
        return callback({ success: false, error: 'ALREADY_IN_ROOM' });
      }

      const room = await storage.getRoom(roomId);
      if (!room) {
        return callback({ success: false, error: 'ROOM_NOT_FOUND' });
      }

      const result = room.addPlayer(player);
      if (!result.success) {
        return callback({ success: false, error: result.error });
      }

      socket.join(room.id);

      // Notificar a otros jugadores
      socket.to(room.id).emit('room:player-joined', {
        player: player.toPublicJSON(),
        room: room.toJSON()
      });

      callback({ success: true, room: room.toJSON() });

      console.log(`[Room] ${player.name} joined ${room.id}`);
    } catch (error) {
      console.error('[Room] Error joining:', error);
      callback({ success: false, error: 'SERVER_ERROR' });
    }
  });

  // Salir de sala
  socket.on('room:leave', async (callback) => {
    try {
      const player = await storage.getPlayerBySocketId(socket.id);

      if (!player || !player.roomId) {
        return callback({ success: false, error: 'NOT_IN_ROOM' });
      }

      const room = await storage.getRoom(player.roomId);
      const roomId = player.roomId;

      if (room) {
        const result = room.removePlayer(player.id);
        socket.leave(room.id);

        // Notificar a otros
        socket.to(room.id).emit('room:player-left', {
          playerId: player.id,
          playerName: player.name,
          newHostId: result.newHostId,
          room: room.toJSON()
        });

        // Si la sala queda vacia, eliminarla
        if (room.players.size === 0) {
          await storage.deleteRoom(room.id);
        }
      }

      player.roomId = null;
      player.board = null;
      player.isReady = false;
      player.isHost = false;

      callback({ success: true });

      console.log(`[Room] ${player.name} left ${roomId}`);
    } catch (error) {
      console.error('[Room] Error leaving:', error);
      callback({ success: false, error: 'SERVER_ERROR' });
    }
  });

  // Cambiar configuracion de sala (solo host)
  socket.on('room:settings', async (data, callback) => {
    try {
      const { winPattern, autoCantor, cantorSpeed } = data;
      const player = await storage.getPlayerBySocketId(socket.id);

      if (!player || !player.roomId) {
        return callback({ success: false, error: 'NOT_IN_ROOM' });
      }

      const room = await storage.getRoom(player.roomId);

      if (!room || room.hostId !== player.id) {
        return callback({ success: false, error: 'NOT_HOST' });
      }

      if (winPattern) room.winPattern = winPattern;
      if (autoCantor !== undefined) room.autoCantor = autoCantor;
      if (cantorSpeed) room.cantorSpeed = cantorSpeed;

      io.to(room.id).emit('room:updated', { room: room.toJSON() });

      callback({ success: true, room: room.toJSON() });
    } catch (error) {
      console.error('[Room] Error updating settings:', error);
      callback({ success: false, error: 'SERVER_ERROR' });
    }
  });
};

const { getStorage } = require('../../storage');
const GameService = require('../../services/GameService');
const { GAME_STATUS } = require('../../config/constants');

module.exports = (io, socket) => {
  const storage = getStorage();
  const gameService = GameService.getInstance(storage);

  // Iniciar partida
  socket.on('game:start', async (data, callback) => {
    // Manejar caso donde data es el callback
    if (typeof data === 'function') {
      callback = data;
      data = {};
    }
    const cb = callback || (() => {});

    try {
      const player = await storage.getPlayerBySocketId(socket.id);

      if (!player || !player.roomId) {
        return cb({ success: false, error: 'NOT_IN_ROOM' });
      }

      const room = await storage.getRoom(player.roomId);

      if (!room || room.hostId !== player.id) {
        return cb({ success: false, error: 'NOT_HOST' });
      }

      if (!room.canStart()) {
        return cb({ success: false, error: 'CANNOT_START' });
      }

      // Inicializar el juego
      await gameService.initializeGame(room);

      // Enviar tableros a cada jugador
      for (const [playerId, p] of room.players) {
        const playerSocket = io.sockets.sockets.get(p.socketId);
        if (playerSocket) {
          playerSocket.emit('game:board-assigned', {
            board: p.board.toJSON()
          });
        }
      }

      io.to(room.id).emit('game:started', {
        room: room.toJSON()
      });

      // Iniciar cantor automatico si esta habilitado
      if (room.autoCantor) {
        gameService.startAutoCantor(room, (cardData) => {
          io.to(room.id).emit('game:card-drawn', cardData);
        });
      }

      cb({ success: true });

      console.log(`[Game] Started in room ${room.id}`);
    } catch (error) {
      console.error('[Game] Error starting:', error);
      cb({ success: false, error: 'SERVER_ERROR' });
    }
  });

  // Marcar carta
  socket.on('game:mark-card', async (data, callback) => {
    const cb = callback || (() => {});
    try {
      const { cardId } = data || {};
      const player = await storage.getPlayerBySocketId(socket.id);

      if (!player || !player.roomId || !player.board) {
        return cb({ success: false, error: 'INVALID_STATE' });
      }

      const room = await storage.getRoom(player.roomId);

      if (!room || room.status !== GAME_STATUS.PLAYING) {
        return cb({ success: false, error: 'GAME_NOT_ACTIVE' });
      }

      const result = gameService.markCard(player, cardId, room);

      if (!result.success) {
        return cb({ success: false, error: result.error });
      }

      // Notificar a otros del progreso
      socket.to(room.id).emit('game:player-marked', {
        playerId: player.id,
        playerName: player.name,
        markedCount: player.board.markedPositions.length
      });

      cb({
        success: true,
        position: result.position,
        markedPositions: player.board.markedPositions
      });
    } catch (error) {
      console.error('[Game] Error marking card:', error);
      cb({ success: false, error: 'SERVER_ERROR' });
    }
  });

  // Gritar Loteria
  socket.on('game:call-loteria', async (data, callback) => {
    if (typeof data === 'function') { callback = data; }
    const cb = callback || (() => {});
    try {
      const player = await storage.getPlayerBySocketId(socket.id);

      if (!player || !player.roomId) {
        return cb({ success: false, error: 'NOT_IN_ROOM' });
      }

      const room = await storage.getRoom(player.roomId);

      if (!room || room.status !== GAME_STATUS.PLAYING) {
        return cb({ success: false, error: 'GAME_NOT_ACTIVE' });
      }

      const isWinner = room.checkWinner(player.id);

      if (isWinner) {
        room.status = GAME_STATUS.FINISHED;
        room.winner = player.id;
        room.finishedAt = new Date();
        player.score += 1;

        gameService.stopAutoCantor(room);

        io.to(room.id).emit('game:winner', {
          winner: player.toPublicJSON(),
          pattern: room.winPattern,
          room: room.toJSON()
        });

        cb({ success: true, isWinner: true });

        console.log(`[Game] ${player.name} won in room ${room.id}!`);
      } else {
        cb({
          success: true,
          isWinner: false,
          message: 'NO_WINNING_PATTERN'
        });
      }
    } catch (error) {
      console.error('[Game] Error calling loteria:', error);
      cb({ success: false, error: 'SERVER_ERROR' });
    }
  });

  // Reiniciar partida
  socket.on('game:restart', async (data, callback) => {
    if (typeof data === 'function') { callback = data; }
    const cb = callback || (() => {});
    try {
      const player = await storage.getPlayerBySocketId(socket.id);

      if (!player || !player.roomId) {
        return cb({ success: false, error: 'NOT_IN_ROOM' });
      }

      const room = await storage.getRoom(player.roomId);

      if (!room || room.hostId !== player.id) {
        return cb({ success: false, error: 'NOT_HOST' });
      }

      await gameService.resetGame(room);

      io.to(room.id).emit('room:updated', { room: room.toJSON() });

      cb({ success: true });

      console.log(`[Game] Restarted in room ${room.id}`);
    } catch (error) {
      console.error('[Game] Error restarting:', error);
      cb({ success: false, error: 'SERVER_ERROR' });
    }
  });

  // Sacar carta manualmente (si el cantor automatico esta deshabilitado)
  socket.on('game:draw-card', async (data, callback) => {
    if (typeof data === 'function') { callback = data; }
    const cb = callback || (() => {});
    try {
      const player = await storage.getPlayerBySocketId(socket.id);

      if (!player || !player.roomId) {
        return cb({ success: false, error: 'NOT_IN_ROOM' });
      }

      const room = await storage.getRoom(player.roomId);

      if (!room || room.hostId !== player.id) {
        return cb({ success: false, error: 'NOT_HOST' });
      }

      if (room.status !== GAME_STATUS.PLAYING) {
        return cb({ success: false, error: 'GAME_NOT_ACTIVE' });
      }

      const result = room.drawNextCard();

      if (!result.success) {
        return cb({ success: false, error: result.error });
      }

      io.to(room.id).emit('game:card-drawn', {
        card: result.card.toJSON(),
        drawnCount: room.drawnCards.length,
        remainingCount: room.deck.length
      });

      cb({ success: true, card: result.card.toJSON() });
    } catch (error) {
      console.error('[Game] Error drawing card:', error);
      cb({ success: false, error: 'SERVER_ERROR' });
    }
  });
};

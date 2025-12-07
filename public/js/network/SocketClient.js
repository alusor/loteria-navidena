class SocketClient {
  constructor() {
    this.socket = io();
    this.connected = false;
    this.playerId = null;

    this.socket.on('connection:success', (data) => {
      this.connected = true;
      console.log('[Socket] Connected:', data.socketId);
    });

    this.socket.on('disconnect', () => {
      this.connected = false;
      console.log('[Socket] Disconnected');
    });
  }

  on(event, callback) {
    this.socket.on(event, callback);
  }

  off(event, callback) {
    this.socket.off(event, callback);
  }

  emit(event, data, callback) {
    if (callback) {
      this.socket.emit(event, data, callback);
    } else {
      this.socket.emit(event, data);
    }
  }

  // Player methods
  joinServer(name, callback) {
    this.emit('player:join', { name }, (response) => {
      if (response.success) {
        this.playerId = response.player.id;
      }
      callback(response);
    });
  }

  setReady(isReady, callback) {
    this.emit('player:ready', { isReady }, callback);
  }

  // Room methods
  createRoom(options, callback) {
    this.emit('room:create', options, callback);
  }

  joinRoom(roomId, callback) {
    this.emit('room:join', { roomId }, callback);
  }

  leaveRoom(callback) {
    this.emit('room:leave', callback);
  }

  updateRoomSettings(settings, callback) {
    this.emit('room:settings', settings, callback);
  }

  // Game methods
  startGame(callback) {
    this.emit('game:start', {}, callback);
  }

  markCard(cardId, callback) {
    this.emit('game:mark-card', { cardId }, callback);
  }

  callLoteria(callback) {
    this.emit('game:call-loteria', {}, callback);
  }

  restartGame(callback) {
    this.emit('game:restart', {}, callback);
  }

  drawCard(callback) {
    this.emit('game:draw-card', {}, callback);
  }
}

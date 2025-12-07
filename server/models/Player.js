class Player {
  constructor({ id, socketId, name, avatarColor = null, roomId = null }) {
    this.id = id;
    this.socketId = socketId;
    this.name = name;
    this.avatarColor = avatarColor || this.generateColor();
    this.roomId = roomId;
    this.board = null;
    this.isReady = false;
    this.isHost = false;
    this.score = 0;
    this.connectedAt = new Date();
    this.lastActivity = new Date();
  }

  generateColor() {
    const colors = [
      '#e74c3c', '#3498db', '#2ecc71', '#f39c12',
      '#9b59b6', '#1abc9c', '#e91e63', '#00bcd4'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  assignBoard(board) {
    this.board = board;
  }

  updateActivity() {
    this.lastActivity = new Date();
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      avatarColor: this.avatarColor,
      roomId: this.roomId,
      isReady: this.isReady,
      isHost: this.isHost,
      score: this.score,
      board: this.board ? this.board.toJSON() : null
    };
  }

  toPublicJSON() {
    return {
      id: this.id,
      name: this.name,
      avatarColor: this.avatarColor,
      isReady: this.isReady,
      isHost: this.isHost,
      score: this.score,
      markedCount: this.board ? this.board.markedPositions.length : 0
    };
  }
}

module.exports = Player;

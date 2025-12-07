const { GAME_STATUS, WIN_PATTERNS, ALL_LINES } = require('../config/constants');

class GameRoom {
  constructor({ id, name, hostId, maxPlayers = 8, winPattern = 'ANY_LINE' }) {
    this.id = id;
    this.name = name;
    this.hostId = hostId;
    this.maxPlayers = maxPlayers;
    this.players = new Map();

    // Configuracion del juego
    this.winPattern = winPattern;
    this.autoCantor = true;
    this.cantorSpeed = 5000;

    // Estado del juego
    this.status = GAME_STATUS.WAITING;
    this.deck = [];
    this.drawnCards = [];
    this.currentCard = null;
    this.winner = null;

    // Timestamps
    this.createdAt = new Date();
    this.startedAt = null;
    this.finishedAt = null;

    // Timer del cantor
    this.cantorTimer = null;
  }

  addPlayer(player) {
    if (this.players.size >= this.maxPlayers) {
      return { success: false, error: 'ROOM_FULL' };
    }
    if (this.status !== GAME_STATUS.WAITING) {
      return { success: false, error: 'GAME_IN_PROGRESS' };
    }

    player.roomId = this.id;
    if (this.players.size === 0) {
      player.isHost = true;
      this.hostId = player.id;
    }

    this.players.set(player.id, player);
    return { success: true };
  }

  removePlayer(playerId) {
    const player = this.players.get(playerId);
    if (!player) return { success: false };

    this.players.delete(playerId);

    // Si era el host, asignar nuevo host
    let newHostId = null;
    if (player.isHost && this.players.size > 0) {
      const newHost = this.players.values().next().value;
      newHost.isHost = true;
      this.hostId = newHost.id;
      newHostId = newHost.id;
    }

    return { success: true, newHostId };
  }

  getPlayer(playerId) {
    return this.players.get(playerId);
  }

  canStart() {
    if (this.players.size < 2) return false;
    return Array.from(this.players.values()).every(p => p.isReady);
  }

  setDeck(deck) {
    this.deck = [...deck];
  }

  drawNextCard() {
    if (this.deck.length === 0) {
      return { success: false, error: 'DECK_EMPTY' };
    }

    const card = this.deck.shift();
    this.drawnCards.push(card.id);
    this.currentCard = card;

    return { success: true, card };
  }

  isCardDrawn(cardId) {
    return this.drawnCards.includes(cardId);
  }

  checkWinner(playerId) {
    const player = this.players.get(playerId);
    if (!player || !player.board) return false;

    if (this.winPattern === 'ANY_LINE') {
      // Verificar si alguna linea esta completa
      return ALL_LINES.some(line => player.board.checkPattern(line));
    }

    const pattern = WIN_PATTERNS[this.winPattern];
    if (!pattern) return false;

    return player.board.checkPattern(pattern);
  }

  reset() {
    this.status = GAME_STATUS.WAITING;
    this.deck = [];
    this.drawnCards = [];
    this.currentCard = null;
    this.winner = null;
    this.startedAt = null;
    this.finishedAt = null;

    // Reset players
    for (const player of this.players.values()) {
      player.board = null;
      player.isReady = false;
    }

    if (this.cantorTimer) {
      clearInterval(this.cantorTimer);
      this.cantorTimer = null;
    }
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      hostId: this.hostId,
      maxPlayers: this.maxPlayers,
      playerCount: this.players.size,
      status: this.status,
      winPattern: this.winPattern,
      autoCantor: this.autoCantor,
      cantorSpeed: this.cantorSpeed,
      currentCard: this.currentCard,
      drawnCardsCount: this.drawnCards.length,
      players: Array.from(this.players.values()).map(p => p.toPublicJSON())
    };
  }
}

module.exports = GameRoom;

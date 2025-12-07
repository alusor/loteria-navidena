const { GAME_STATUS, BOARD_SIZE } = require('../config/constants');
const { shuffle, pickRandom } = require('../utils/shuffle');
const Board = require('../models/Board');

let instance = null;

class GameService {
  constructor(storage) {
    this.storage = storage;
    this.cantorTimers = new Map();
  }

  static getInstance(storage) {
    if (!instance) {
      instance = new GameService(storage);
    }
    return instance;
  }

  async initializeGame(room) {
    const cards = await this.storage.getAllCards();
    if (cards.length < BOARD_SIZE) {
      throw new Error('Not enough cards to start game');
    }

    // Barajar el mazo
    const deck = shuffle([...cards]);
    room.setDeck(deck);

    // Crear tablero para cada jugador
    for (const player of room.players.values()) {
      const boardCards = pickRandom(cards, BOARD_SIZE).map(c => c.id);
      const board = new Board({
        playerId: player.id,
        cards: boardCards
      });
      player.assignBoard(board);
    }

    room.status = GAME_STATUS.PLAYING;
    room.startedAt = new Date();

    return room;
  }

  startAutoCantor(room, onCardDrawn) {
    console.log(`[Cantor] Starting auto cantor for room ${room.id}, speed: ${room.cantorSpeed}ms`);

    if (this.cantorTimers.has(room.id)) {
      this.stopAutoCantor(room);
    }

    const drawCard = () => {
      if (room.status !== GAME_STATUS.PLAYING) {
        console.log(`[Cantor] Room ${room.id} not playing, stopping`);
        this.stopAutoCantor(room);
        return;
      }

      const result = room.drawNextCard();
      if (result.success) {
        console.log(`[Cantor] Drew card: ${result.card.nameEs} (${room.drawnCards.length}/54)`);
        onCardDrawn({
          card: result.card.toJSON(),
          drawnCount: room.drawnCards.length,
          remainingCount: room.deck.length
        });
      } else {
        console.log(`[Cantor] Deck empty, game finished`);
        room.status = GAME_STATUS.FINISHED;
        this.stopAutoCantor(room);
        onCardDrawn({
          card: null,
          drawnCount: room.drawnCards.length,
          remainingCount: 0,
          deckEmpty: true
        });
      }
    };

    // Primera carta después de 2 segundos
    setTimeout(() => {
      drawCard();
      // Siguientes cartas en intervalos
      const timer = setInterval(drawCard, room.cantorSpeed);
      this.cantorTimers.set(room.id, timer);
      room.cantorTimer = timer;
    }, 2000);
  }

  stopAutoCantor(room) {
    console.log(`[Cantor] Stopping auto cantor for room ${room.id}`);
    const timer = this.cantorTimers.get(room.id);
    if (timer) {
      clearInterval(timer);
      this.cantorTimers.delete(room.id);
    }
    if (room.cantorTimer) {
      clearInterval(room.cantorTimer);
      room.cantorTimer = null;
    }
  }

  async resetGame(room) {
    this.stopAutoCantor(room);
    room.reset();
    return room;
  }

  markCard(player, cardId, room) {
    if (!player.board) {
      return { success: false, error: 'NO_BOARD' };
    }

    if (!room.isCardDrawn(cardId)) {
      return { success: false, error: 'CARD_NOT_DRAWN' };
    }

    return player.board.markCard(cardId);
  }
}

module.exports = GameService;

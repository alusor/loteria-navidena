class Board {
  constructor({ playerId, cards, markedPositions = [] }) {
    this.playerId = playerId;
    this.cards = cards; // Array de 16 Card IDs
    this.markedPositions = [...markedPositions];
    this.createdAt = new Date();
  }

  markCard(cardId) {
    const position = this.cards.indexOf(cardId);
    if (position !== -1 && !this.markedPositions.includes(position)) {
      this.markedPositions.push(position);
      return { success: true, position };
    }
    return { success: false, position: -1 };
  }

  hasCard(cardId) {
    return this.cards.includes(cardId);
  }

  isPositionMarked(position) {
    return this.markedPositions.includes(position);
  }

  checkPattern(pattern) {
    return pattern.every(pos => this.markedPositions.includes(pos));
  }

  reset() {
    this.markedPositions = [];
  }

  toJSON() {
    return {
      playerId: this.playerId,
      cards: this.cards,
      markedPositions: this.markedPositions
    };
  }

  static fromJSON(json) {
    return new Board(json);
  }
}

module.exports = Board;

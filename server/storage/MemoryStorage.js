const StorageAdapter = require('./StorageAdapter');
const Card = require('../models/Card');
const fs = require('fs').promises;
const path = require('path');

class MemoryStorage extends StorageAdapter {
  constructor() {
    super();
    this.players = new Map();
    this.rooms = new Map();
    this.cards = new Map();
    this.socketToPlayer = new Map();
  }

  // === PLAYERS ===
  async createPlayer(player) {
    this.players.set(player.id, player);
    this.socketToPlayer.set(player.socketId, player.id);
    return player;
  }

  async getPlayer(playerId) {
    return this.players.get(playerId) || null;
  }

  async getPlayerBySocketId(socketId) {
    const playerId = this.socketToPlayer.get(socketId);
    if (!playerId) return null;
    return this.players.get(playerId) || null;
  }

  async updatePlayer(playerId, updates) {
    const player = this.players.get(playerId);
    if (!player) return null;

    Object.assign(player, updates);
    player.lastActivity = new Date();
    return player;
  }

  async deletePlayer(playerId) {
    const player = this.players.get(playerId);
    if (player) {
      this.socketToPlayer.delete(player.socketId);
      this.players.delete(playerId);
      return true;
    }
    return false;
  }

  // === ROOMS ===
  async createRoom(room) {
    this.rooms.set(room.id, room);
    return room;
  }

  async getRoom(roomId) {
    return this.rooms.get(roomId.toUpperCase()) || null;
  }

  async updateRoom(roomId, updates) {
    const room = this.rooms.get(roomId);
    if (!room) return null;

    Object.assign(room, updates);
    return room;
  }

  async deleteRoom(roomId) {
    return this.rooms.delete(roomId);
  }

  async getAllRooms() {
    return Array.from(this.rooms.values());
  }

  async getRoomsByStatus(status) {
    return Array.from(this.rooms.values())
      .filter(room => room.status === status);
  }

  // === CARDS ===
  async loadCards() {
    try {
      const cardsPath = path.join(__dirname, '../../public/data/cards.json');
      const data = await fs.readFile(cardsPath, 'utf-8');
      const cardsData = JSON.parse(data);

      this.cards.clear();
      cardsData.forEach(cardData => {
        const card = Card.fromJSON(cardData);
        this.cards.set(card.id, card);
      });

      console.log(`[Storage] Loaded ${this.cards.size} cards`);
      return Array.from(this.cards.values());
    } catch (error) {
      console.error('[Storage] Error loading cards:', error.message);
      return [];
    }
  }

  async getCard(cardId) {
    return this.cards.get(cardId) || null;
  }

  async getAllCards() {
    return Array.from(this.cards.values());
  }

  // === UTILITY ===
  async clear() {
    this.players.clear();
    this.rooms.clear();
    this.socketToPlayer.clear();
  }

  async healthCheck() {
    return {
      status: 'healthy',
      type: 'memory',
      stats: {
        players: this.players.size,
        rooms: this.rooms.size,
        cards: this.cards.size
      }
    };
  }
}

module.exports = MemoryStorage;

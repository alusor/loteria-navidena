/**
 * Interfaz base para el Storage Adapter
 * Todas las implementaciones deben seguir este contrato
 */
class StorageAdapter {
  // === PLAYERS ===
  async createPlayer(player) {
    throw new Error('Method not implemented');
  }

  async getPlayer(playerId) {
    throw new Error('Method not implemented');
  }

  async getPlayerBySocketId(socketId) {
    throw new Error('Method not implemented');
  }

  async updatePlayer(playerId, updates) {
    throw new Error('Method not implemented');
  }

  async deletePlayer(playerId) {
    throw new Error('Method not implemented');
  }

  // === ROOMS ===
  async createRoom(room) {
    throw new Error('Method not implemented');
  }

  async getRoom(roomId) {
    throw new Error('Method not implemented');
  }

  async updateRoom(roomId, updates) {
    throw new Error('Method not implemented');
  }

  async deleteRoom(roomId) {
    throw new Error('Method not implemented');
  }

  async getAllRooms() {
    throw new Error('Method not implemented');
  }

  async getRoomsByStatus(status) {
    throw new Error('Method not implemented');
  }

  // === CARDS ===
  async loadCards() {
    throw new Error('Method not implemented');
  }

  async getCard(cardId) {
    throw new Error('Method not implemented');
  }

  async getAllCards() {
    throw new Error('Method not implemented');
  }

  // === UTILITY ===
  async clear() {
    throw new Error('Method not implemented');
  }

  async healthCheck() {
    throw new Error('Method not implemented');
  }
}

module.exports = StorageAdapter;

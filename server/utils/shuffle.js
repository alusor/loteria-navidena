/**
 * Fisher-Yates shuffle algorithm
 * @param {Array} array - Array to shuffle
 * @returns {Array} - Shuffled array (mutates original)
 */
function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

/**
 * Generate a random room code
 * @param {number} length - Length of the code
 * @returns {string} - Random room code
 */
function generateRoomCode(length = 6) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

/**
 * Pick random items from array
 * @param {Array} array - Source array
 * @param {number} count - Number of items to pick
 * @returns {Array} - Array of picked items
 */
function pickRandom(array, count) {
  const shuffled = [...array];
  shuffle(shuffled);
  return shuffled.slice(0, count);
}

module.exports = {
  shuffle,
  generateRoomCode,
  pickRandom
};

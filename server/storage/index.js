const MemoryStorage = require('./MemoryStorage');

let storageInstance = null;

function createStorage(type = 'memory') {
  if (storageInstance) {
    return storageInstance;
  }

  switch (type) {
    case 'memory':
    default:
      storageInstance = new MemoryStorage();
      break;
  }

  return storageInstance;
}

function getStorage() {
  if (!storageInstance) {
    return createStorage();
  }
  return storageInstance;
}

module.exports = {
  createStorage,
  getStorage
};

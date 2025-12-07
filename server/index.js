require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const cors = require('cors');

const routes = require('./routes');
const { createStorage } = require('./storage');
const setupSocket = require('./socket');

const app = express();
const server = http.createServer(app);

// Configuracion CORS para ngrok y desarrollo
const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST'],
    credentials: true
  },
  pingTimeout: 60000,
  pingInterval: 25000
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Trust proxy para ngrok
app.set('trust proxy', true);

// Rutas API
app.use(routes);

// Ruta principal
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Inicializar storage y cargar cartas
const storage = createStorage(process.env.STORAGE_TYPE || 'memory');

// Setup Socket.IO
setupSocket(io);

// Iniciar servidor
const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await storage.loadCards();

    server.listen(PORT, () => {
      console.log(`
╔════════════════════════════════════════════════════════╗
║                                                        ║
║   🎄 LOTERIA NAVIDENA - Servidor Iniciado 🎄          ║
║                                                        ║
║   Local:    http://localhost:${PORT}                     ║
║                                                        ║
║   Para exponer con ngrok:                              ║
║   ngrok http ${PORT}                                     ║
║                                                        ║
╚════════════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('Error starting server:', error);
    process.exit(1);
  }
}

start();

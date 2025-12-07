# Lotería Navideña

Juego de Lotería Mexicana con temática navideña. Multijugador en tiempo real usando p5.js para los visuales y Socket.IO para la comunicación.

## Características

- **Multijugador en tiempo real** - Crea salas y juega con amigos
- **50 cartas navideñas** - Imágenes generadas con IA
- **Cantor automático** - Saca cartas automáticamente con Text-to-Speech en español
- **Tablero interactivo** - Click para marcar cartas en tu tablero 4x4
- **Patrones de victoria** - Línea horizontal, vertical o diagonal
- **Efectos visuales** - Nieve cayendo, animaciones de cartas

## Requisitos

- Node.js 18+
- npm

## Instalación

```bash
# Clonar el repositorio
git clone https://github.com/alusor/loteria-navidena.git
cd loteria-navidena

# Instalar dependencias
npm install

# Iniciar el servidor
npm start
```

El juego estará disponible en `http://localhost:3000`

## Cómo jugar

1. **Crear sala** - Un jugador crea la sala y comparte el código
2. **Unirse** - Los demás jugadores ingresan el código para unirse
3. **Listo** - Todos marcan "Listo" cuando estén preparados
4. **Iniciar** - El host inicia el juego
5. **Marcar** - Click en las cartas de tu tablero cuando el cantor las anuncie
6. **¡Lotería!** - Presiona el botón cuando completes una línea

## Estructura del proyecto

```
loteria-navidena/
├── server/
│   ├── index.js              # Servidor Express + Socket.IO
│   ├── models/               # Card, Board, Player, GameRoom
│   ├── services/             # GameService (lógica del juego)
│   ├── socket/handlers/      # Eventos de Socket.IO
│   ├── storage/              # Almacenamiento en memoria
│   └── routes/               # API REST
├── public/
│   ├── index.html
│   ├── js/
│   │   ├── sketch.js         # Setup p5.js
│   │   ├── game/             # GameManager, PlayerBoard, Cantor
│   │   ├── components/       # Button, Lobby, InputField
│   │   ├── animations/       # SnowEffect, CardFlip
│   │   └── network/          # SocketClient
│   ├── assets/cards/         # Imágenes de las cartas
│   └── data/cards.json       # Definición de cartas
└── package.json
```

## Tecnologías

- **Frontend**: p5.js, Web Speech API
- **Backend**: Node.js, Express, Socket.IO
- **Comunicación**: WebSockets en tiempo real

## Eventos Socket.IO

| Cliente → Servidor | Descripción |
|-------------------|-------------|
| `room:create` | Crear nueva sala |
| `room:join` | Unirse a sala existente |
| `game:start` | Iniciar partida (host) |
| `game:mark-card` | Marcar carta en tablero |
| `game:call-loteria` | Gritar ¡Lotería! |

| Servidor → Cliente | Descripción |
|-------------------|-------------|
| `game:board-assigned` | Tablero asignado al jugador |
| `game:card-drawn` | Nueva carta cantada |
| `game:winner` | Alguien ganó |

## Licencia

MIT

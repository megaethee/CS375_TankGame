# Server.js entrypoint
This is the first file I began working on. As of Nov 8th, it has a lot of extraneous code.
- Initially we began with demo ws repo created in Weeks 4 and 5. This got ./server.js, ./public/index.html, and ./public/game.html working to display a button that creates a room in websocket between our server and client. We used a 5 letter random string as the ids for each room created. Because these room connections are distinct but can hold a subset of client connections with shared server state interactions, we refer to the socket rooms as games. 
    - created url /game/:gameCode for displaying a new socket.io room represented in ./public/game.html
    - socket handled in io.on('connection') event
- Notes on socket.io rooms and found a couple of boilerplate examples to get started on server code.
- 

 * From: https://github.com/rumduth/AgarIO-Clone#%EF%B8%8F-architecture-overview
 * Connection: Client connects via Socket.io
 * Initialization: Server sends initial game state 
 * Movement: Client sends movement vectors via 'tock' events
 * Updates: Server broadcasts game state via 'tick' events
 * Collisions: Server handles collision detection and scoring 

I'm partly putting some notes here for my own sake but I imagine everyone may appreciate this explanation.

# About our project structure and the two servers we currently have

We currently develop into two separate servers, which is common for modern web applications and io games.

`BackEnd` contains our express/socket.io server.
`FrontEnd` contains our Pixijs client application developed using Vite.

During development, the browser loads frontend assets from vite while connecting to the Backend. Two servers will have to be running on two terminal windows simultaneously.
During production, the Frontend is first built to `Backend/app/public/build/`, then served by the Backend (so only one server will be running)

# Development servers

## `BackEnd/`
* Creates and manages game sessions
* Handle socket.io connections
* Maintain game state
* Process client messages and alter game state accordingly

Runs on port `https://localhost:3000`

## `FrontEnd/`
* Render the game using pixiJS
* Handle player input
* connect to backend via socket.io-client
* Display the game state sent by the server.

Runs on port `https://localhost:5173`

`BackEnd` is an express server listening for client connections via socket.io We will be using `BackEnd` in production.
* listens on port 3000 for new connections
* serves requests to https://localhost:3000/

`FrontEnd/` is a Vite server/application developed on port 5173. We only use this in development
* browser loads assets from Vite and talks to BackEnd via websockets.
* 

# Running `FrontEnd/` while developing

1. Open Terminal 1 in `FinalProject/BackEnd/app` and run `node server.js` to start the express server
2. Open Terminal 2 in `FinalProject/FrontEnd/TankGame` and run `npm run dev`

# Running `Backend/` only in production

1. In `FinalProject/FrontEnd/TankGame`, run `npm run build`. This will build the FrontEnd folder and put it in `Backend/app/public/build/` (or whichever line `outputDir` is set to in `vite.config.js`).
2. Switch to `FinalProject/BackEnd/app/` then run `node server.js` alone.
In production, we don't need to run FrontEnd's vite server.
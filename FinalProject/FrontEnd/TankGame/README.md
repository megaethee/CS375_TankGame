# FrontEnd files created so far

- `BackEnd/app/

# About our project structure and the two servers we currently have

We currently develop into two separate servers, which is common for modern web applications and io games.

`BackEnd` contains our express/socket.io server.
`FrontEnd` contains our Pixijs client application developed using Vite.

During development, the browser loads frontend assets from vite while connecting to the Backend. Two servers will have to be running on two terminal windows simultaneously.
During production, the Frontend is first built to `Backend/app/public/build/`, then served by the Backend (so only one server will be running)

# Development servers

## `BackEnd/`
* Creates and manages game sessions.
* Handles socket.io connections.
* Maintains game state.
* Processes client messages and alter game state accordingly

Runs on `https://localhost:3000`

## `FrontEnd/`
* Renders the game using pixiJS
* Handles player input
* Connects to backend via socket.io-client
* Displays the game state sent by the server.

Runs on `https://localhost:5173`

# Running `FrontEnd/` while developing

## Terminal 1 (starting in `BackEnd/app/`)

run `node server.js` to start the express/socket.io server on port 3000.

## Terminal 2 (starting in `FrontEnd/TankGame/)

first, run `npm run build` which will fill the folder in `Backend/app/public/build/`.

run `npm run dev` to start a Vite development server on port 5173.

Now, in browser, go to `https://localhost:5173` which should display the contents of FrontEnd/TankGame/index.html.

# Production build

In actual deployment, only the Backend server needs to run.

## Build the FrontEnd

from `FrontEnd/TankGame/`, run `npm run build`.

This will have vite build the FrontEnd and output it to `Backend/app/public/build` as specified in vite.config.js (the variable `build.outputDir`).

Now, navigate to `BackEnd/app/` and run `node server.js` to start up the BackEnd server.

The BackEnd will
* Serve the generated FrontEnd files in `public/build/`.
* Host the Socket.IO server.
* Host game routes.


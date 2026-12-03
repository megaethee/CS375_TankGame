import { io } from "socket.io-client";
import { Application, Assets, Graphics } from "pixi.js";
import { Drawing } from "./drawing.js";

let socket = null;

async function connect() { 
    // If running in development, the url argument needs to be specified since the server will listen on port 3000.
    // but when express serves everything, we don't need to specify the url.
    //this.socket = import.meta.env.DEV
    //  ? io("http://localhost:3000")
    //  : io(); // accesses port 8000
    //this.socket.on("connect", () => {
    //  console.log(`client ${this.socket.id} connected`); 
    //})

    //socket = io("http://localhost:5173");

    socket = io("http://localhost:3000");
    //socket.on("connect", () => {
    //  console.log(`client ${this.socket.id} connected`);
    //})

    start();
}

async function start() {
  // Create a new application
  const app = new Application();

  // Initialize the application
  await app.init({ background: "#a2a2f2", resizeTo: window });

  // Append the application canvas to the document body
  const pixiContainer = document.getElementById("pixi-container");
  if (pixiContainer) {
    pixiContainer.appendChild(app.canvas);
  }

  // GLobal elements which can remain in main and passed into satellite scripts 

  // Mouse position
  let mousePos = { x: 0, y: 0 };
  app.stage.eventMode = "static";
  app.stage.hitArea = app.screen;
  app.stage.on("mousemove", (event) => {
    socket.emit("mouseMovement", {
      x: event.global.x,
      y: event.global.y
    })
    //mousePos.x = event.global.x;
    //mousePos.y = event.global.y;
  });

  // Handle Drawing "bullets"
  //const draw = new Drawing();
  //draw.setMousePos(mousePos);
  //draw.initDrawing(app); 
 
  // Listen for animate update
  let code = null;
  socket.on("mouseMoved", (data) => {
    mousePos.x = data.x;
    mousePos.y = data.y;
    code = data.id;
  })
  app.ticker.add((time) => {  
    console.log(code + " " + mousePos.x);
    //console.log( + mousePos.y); 
    //draw.tickerFunc();
  });
}

await connect();
//start();

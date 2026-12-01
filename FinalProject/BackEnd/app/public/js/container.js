import { Application, Assets, Graphics } from "pixi.js";

async function start() {
    const app = new Application();

    // Initialize the application
    await app.init({ background: "#f3f3f3", resizeTo: window });

    // Append the application canvas to the document body
    const pixiContainer = document.getElementById("pixi-container");
    if (pixiContainer) {
        pixiContainer.appendChild(app.canvas);
    }
    const topwall = new Graphics().rect(0, 0, 600, wallSize).fill("black");
    app.stage.addChild(topwall);
} start();
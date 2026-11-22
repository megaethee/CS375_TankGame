import { io } from "socket.io-client";
import { initPixi } from "./initPixi.js";
import { TankRenderer } from "./tankRenderer.js";

const socket = io();

const app = await initPixi();
const renderer = new TankRenderer(app);


socket.on("connect", () => {
    console.log("Connected:", socket.id);
});
socket.on("updatePlayers", (state) => {
    renderer.render(state);
});


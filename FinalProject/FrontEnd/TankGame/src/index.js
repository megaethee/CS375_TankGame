// entrypoint for the Frontend.
import { LobbyState } from "./states/LobbyState";
import { TankGameApplication } from "./TankGameApplication"

let app = null;


if(import.meta.env.DEV) {
    let gameCode = localStorage.getItem("gameCode");
    console.log(gameCode);
    console.log(typeof gameCode);
    console.log(gameCode === null);
    console.log(gameCode === "null");
    if (gameCode === null) {
        console.log("No game found, attempting to get backend to make one...");
        const response = await fetch(
            "/backend/game", {
                method: "POST"
            }
        );
        const urlParts = new URL(response.url)
        const data = await response.json();
        localStorage.setItem("gameCode", data.gameCode);
        console.log(data.gameCode);
        app = new TankGameApplication();
        app.gameCode = data.gameCode;
        await app.init();

    } else {
        await app.connect();
        app.addPlayer(app.socket.id);
    }

    
    
    // app.changeState(new LobbyState())

}

// import { start } from "./TankGame
// Application"
// start();
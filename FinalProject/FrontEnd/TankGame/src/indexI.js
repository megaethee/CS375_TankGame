// entrypoint for the Frontend.
import { LobbyState } from "./states/LobbyState";
import { TankGameApplication } from "./TankGameApplication"

const tankGameApp = new TankGameApplication();
tankGameApp.init();
// entrypoint for the Frontend.
import { TankGameApplication } from "./TankGameApplication"
const app = new TankGameApplication();
await app.init();

// import { start } from "./TankGameApplication"
// start();
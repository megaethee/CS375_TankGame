// entrypoint for 
import { TankGameApplication, start } from "./TankGameApplication"
const app = new TankGameApplication();
await app.init();
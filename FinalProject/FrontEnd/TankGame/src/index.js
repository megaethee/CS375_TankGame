// entrypoint for TankGameApplication(); main.js i still the place if you want to use the start() function instead.
import { TankGameApplication } from "./TankGameApplication"

async function start() {
  let tankGameApp = new TankGameApplication();
  await tankGameApp.init();
}

// import { start } from "./TankGameApplication"
// start();
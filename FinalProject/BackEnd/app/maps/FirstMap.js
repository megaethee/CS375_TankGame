module.exports = {
    // this is 1:1 with pixijs's rendering logic.
    // the width and height therefore come straight from pixijs.
    name: "first map",
    width: 600,
    height: 400,
    // FrontEnd/src/TankGameApplication.setWalls() has 4 .position() calls. That's where the x, y come from right now.
    // width and height, I copied from the .rect() calls.
    // in the long term, having our coordinate system still based off pixels is a horrible idea that will make loading assets nightmarish.
    // the best option would be tiles. but I do not have it in me to add that right now.
    walls: [
        // top wall
        {
            x: 300,
            y: 10,
            width: 600,
            height: 20
        },
        // left wall
        {
            x: 10,
            y: 200,
            width: 20,
            height: 400,
        },
        // right wall
        {
            x: 590,
            y: 200,
            width: 20,
            height: 400,
        },
        // bottom wall
        {
            x: 300,
            y: 390,
            width: 600,
            height: 20
        }
    ]
}
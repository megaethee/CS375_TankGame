import { Application, Assets, Sprite, Graphics, Texture, Mesh, MeshRope, Shader, Point } from "pixi.js";

export class Drawing {
    // Initializing coordinate history array and points array for meshRope
    drawSize = 100;
    history = [];
    points = [];
    mousePos = null; 
    isMouseDown = false;

    loopPoints() {
        for (let i=0; i<this.drawSize; i++) {
            this.points.push(new Point(0, 0));
        }
    }
    
    initDrawing(app) {
        this.loopPoints();
        const rect = new Graphics().rect(0, 0, 50, 25).fill('red'); 
        const rectTexture = app.renderer.generateTexture(rect);

        let points = this.points;
        // What probably needs to be done here is for a new rope to be made on mouse down and destroyed on mouse up events. That's gonna suck, but will solve ghosting issues
        const drawRope = new MeshRope({
            texture: rectTexture,
            points,
            textureScale: 0,
        });

        app.stage.addChild(drawRope);

        
        // Mouse events
        app.stage.eventMode = 'static';
        app.stage.hitArea = app.screen;
        app.stage.on('mousemove', event => { 
        if (!this.isMouseDown) return; 
        this.mousePos = this.mousePos || { x: 0, y: 0 };
        this.mousePos.x = event.global.x;
        this.mousePos.y = event.global.y; 
        });
        app.stage.on('mousedown', event => {
        this.isMouseDown = true;
        });
        app.stage.on('mouseup', event => {
        this.isMouseDown = false;
        });
    }

    tickerFunc() {
        if (!this.mousePos) return;

        if (this.isMouseDown) {
            if (this.history.length > this.drawSize)
                this.history.pop();
            this.history.unshift({x: this.mousePos.x, y: this.mousePos.y});
        
            for (let i=0; i<this.drawSize; i++) {
                if (this.history[i] === undefined) return;
                this.points[i].x = this.history[i].x;
                this.points[i].y = this.history[i].y;
            }  
        }
    }
}
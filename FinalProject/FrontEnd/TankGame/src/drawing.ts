import { Application, Assets, Sprite, Graphics, Texture, Mesh, MeshRope, Shader, Point } from "pixi.js";

export class Drawing {
    // Initializing coordinate history array and points array for meshRope
    drawSize = 600;
    history = [];
    allPoints = [[], []]; 
    mousePos = null; 
    isMouseDown = false;
    x = 0;

    loopPoints(pointS) {
        for (let i=0; i<this.drawSize; i++) {
            pointS.push(new Point(0, 0));
        }
    }
    
    initDrawing(app) {
        this.loopPoints(this.allPoints[0]);
        this.loopPoints(this.allPoints[1]);
        
        const redRect = new Graphics().rect(0, 0, 50, 25).fill('red'); 
        const redTexture = app.renderer.generateTexture(redRect);

        const greenRect = new Graphics().rect(0, 0, 50, 25).fill('green'); 
        const greenTexture = app.renderer.generateTexture(greenRect);

        const yellowRect = new Graphics().rect(0, 0, 50, 25).fill('yellow'); 
        const yellowTexture = app.renderer.generateTexture(yellowRect); 
         
        // What probably needs to be done here is for a new rope to be made on mouse down and destroyed on mouse up events. That's gonna suck, but will solve ghosting issues 
        const redRope = new MeshRope({
            texture: redTexture,
            points: this.allPoints[0],
            textureScale: 0,
        });
        const greenRope = new MeshRope({
            texture: greenTexture,
            points: this.allPoints[1],
            textureScale: 0,
        });
        
        //const yellowRope = new MeshRope({
        //    texture: yellowTexture,
        //    points: this.points,
        //    textureScale: 0,
        //});
        const ropeArr = [redRope, greenRope];
        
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
            if (this.x > 1) this.x = 0;
            app.stage.addChild(ropeArr[this.x]); 
            this.isMouseDown = true;
        });
        app.stage.on('mouseup', event => { 
            this.x++;
            this.isMouseDown = false;
        });
    }

    tickerFunc() {
        if (!this.mousePos) return;

        if (this.isMouseDown) {
            if (this.history.length > this.drawSize)
                this.history.pop();
            this.history.unshift({x: this.mousePos.x, y: this.mousePos.y});
            console.log(this.x); 
            for (let i=0; i<this.drawSize; i++) {
                if (this.history[i] === undefined) return;  
                this.allPoints[this.x][i].x = this.history[i].x;
                this.allPoints[this.x][i].y = this.history[i].y; 
            }   
        }
    }
}
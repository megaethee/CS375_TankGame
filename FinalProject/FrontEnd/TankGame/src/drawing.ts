import { Application, Assets, Sprite, Graphics, Texture, Mesh, MeshRope, Shader, Point } from "pixi.js";

export class Drawing {
    // Initializing coordinate history array and points array for meshRope
    drawSize = 300;
    history = []; 
    points = [];
    mousePos = null; 
    isMouseDown = false; 

    loopPoints(pointS) { 
        for (let i=0; i<this.drawSize; i++) { 
            console.log("looping points");
            pointS.push(new Point(0, 0));
        } 
    }
    
    initDrawing(app) {        
        this.loopPoints(this.points);
        
        const redRect = new Graphics().rect(0, 0, 50, 25).fill('red'); 
        const redTexture = app.renderer.generateTexture(redRect);
         
        // What probably needs to be done here is for a new rope to be made on mouse down and destroyed on mouse up events. That's gonna suck, but will solve ghosting issues 
        const redRope = new MeshRope({
            texture: redTexture,
            points: this.points,
            textureScale: 1,
        });
     
        app.stage.addChild(redRope);
        
        // Mouse events  
        app.stage.eventMode = 'static';
        app.stage.hitArea = app.screen;
        app.stage.on('mousemove', event => {  
            this.mousePos = this.mousePos || { x: 0, y: 0 };
            this.mousePos.x = event.global.x;
            this.mousePos.y = event.global.y;  
        });
        app.stage.on('mousedown', event => {    
            this.history = [];
            for (let i=this.drawSize-1; i>=0; i--) {
                this.points[i].x = this.mousePos.x;
                this.points[i].y = this.mousePos.y;
            }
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
             
            console.log("Doing ticker func");
            for (let i=0; i<this.drawSize; i++) {
                if (this.history[i] === undefined) return;  
                this.points[i].x = this.history[i].x;
                this.points[i].y = this.history[i].y;
            }           
        }
    }
}
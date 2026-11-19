import { Application, Assets, Sprite, Graphics, Texture, Mesh, MeshRope, Shader, Point } from "pixi.js";

export class Drawing {
    // Initializing coordinate history array and points array for meshRope
    drawSize = 300;
    history = [];  
    points = [];
    mousePos = null; 
    isMouseDown = false; 
    d = 0;
    colors = ['red', 'green', 'blue', 'purple'];
    static isDragging = false; 

    loopPoints(pointS) { 
        for (let i=0; i<this.drawSize; i++) { 
            console.log("looping points");
            pointS.push(new Point(0, 0));
        } 
    }
    
    initDrawing(app) {    
        let ropes = [];  
        // This initializes all new mesh ropes which are on standby for drawing; in effect, there can be as many ropes as there are colors in the colors array
        for (let i=0; i<this.colors.length; i++) {
            this.points.push([]);
            this.loopPoints(this.points[i]);
            ropes.push(this.createRope(i, app));
            app.stage.addChild(ropes[i]);
        } 
               
        // Mouse events  
        app.stage.eventMode = 'static';
        app.stage.hitArea = app.screen;
        app.stage.on('mousemove', event => {  
            this.mousePos = this.mousePos || { x: 0, y: 0 };
            this.mousePos.x = event.global.x;
            this.mousePos.y = event.global.y;    
        });
        app.stage.on('mousedown', event => {    
            if (Drawing.isDragging) {
                if (this.d > this.points.length-1) this.d = 0; 
                console.log(this.d);
                // This right here is what allows the seperation of the mesh ropes
                this.history = [];
                for (let i=this.drawSize-1; i>=0; i--) {
                    this.points[this.d][i].x = this.mousePos.x;
                    this.points[this.d][i].y = this.mousePos.y;
                }
                this.isMouseDown = true;  
            }
        });
        app.stage.on('mouseup', event => {    
            if (Drawing.isDragging) {
                this.isMouseDown = false; 
                this.d++;
            }
        });
    } 

    createRope(i, app) { 
        const rect = new Graphics().rect(0, 0, 50, 25).fill(this.colors[i]); 
        const rectTexture = app.renderer.generateTexture(rect);

        const rope = new MeshRope({
            texture: rectTexture,
            points: this.points[i],
            textureScale: 1,
        });

        return rope;
    } 
    // Need seperate rope mesh objects to be associated per circle object
    grab(app) { 
        app.stage.on('mousedown', event => {
            if (!Drawing.isDragging) {
                const circle = new Graphics().circle(0, 0, 30).fill('red');
                const circleTex = app.renderer.generateTexture(circle);
                const grab = new Sprite(circleTex);
                grab.position.set(this.mousePos.x, this.mousePos.y);
                grab.anchor.set(0.5);
                grab.eventMode = 'static';
                grab.cursor = 'pointer'; 
                grab.on('mousedown', onGrabStart, grab);
                app.stage.addChild(grab);
            }
        });
        let dragTarget = null;  
        app.stage.on('mouseup', onGrabEnd);
        function onGrabMove(event)
        {
            if (dragTarget) {
                dragTarget.parent.toLocal(event.global, null, dragTarget.position);
            }
        }
        function onGrabStart()
        {
            dragTarget = this;  
            Drawing.isDragging = true;
            app.stage.on('mousemove', onGrabMove);
        }
        function onGrabEnd()
        {
            if (dragTarget) {
                app.stage.off('mousemove', onGrabMove);
                app.stage.removeChild(dragTarget); 
                dragTarget = null;  
                Drawing.isDragging = false; 
            }
        } 
    }

    tickerFunc() {
        if (!this.mousePos) return;
        //console.log(Drawing.isDragging);
        if (this.isMouseDown && Drawing.isDragging) {
            if (this.history.length > this.drawSize)
                this.history.pop();
            this.history.unshift({x: this.mousePos.x, y: this.mousePos.y});
            //console.log("Doing ticker func");
            for (let i=0; i<this.drawSize; i++) {
                if (this.history[i] === undefined) return;  
                this.points[this.d][i].x = this.history[i].x;
                this.points[this.d][i].y = this.history[i].y;
            }           
        } 
    }
}
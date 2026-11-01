const express = require('express');
const app = express();
const http = require('http');
const server = http.createServer(app);
const { Server } = require("socket.io");
let port = 3000;
let hostname = "localhost";
app.use(express.static("public"));
const io = new Server(server);

app.get('/add-client/:userId', (req, res) => {
    const userId = req.params.userId;

    console.log(`New userId from client: ${userId}`);

    res.json({userId});
});

app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});

io.on('connection', (socket) => {
    console.log('a user connected');
    socket.on('disconnect', () => {
      console.log('user disconnected');
    });
  });

server.listen(port, hostname, () => {
  console.log(`http://${hostname}:${port}`);
});
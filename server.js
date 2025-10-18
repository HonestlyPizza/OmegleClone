const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Serve static files
app.use(express.static(path.join(__dirname)));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Store waiting users and active connections
let waitingUsers = [];
let activeConnections = new Map(); // socket.id -> partner socket.id

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);
    broadcastOnlineCount();

    socket.on('find-partner', () => {
        // Remove from any existing connection
        disconnectPartner(socket);
        
        // Remove from waiting list if already there
        waitingUsers = waitingUsers.filter(id => id !== socket.id);
        
        // Try to match with someone
        if (waitingUsers.length > 0) {
            const partnerId = waitingUsers.shift();
            const partnerSocket = io.sockets.sockets.get(partnerId);
            
            if (partnerSocket) {
                // Create connection
                activeConnections.set(socket.id, partnerId);
                activeConnections.set(partnerId, socket.id);
                
                // Notify both users
                socket.emit('matched', { shouldCreateOffer: true });
                partnerSocket.emit('matched', { shouldCreateOffer: false });
                
                console.log('Matched:', socket.id, 'with', partnerId);
            } else {
                // Partner disconnected, add current user to waiting
                waitingUsers.push(socket.id);
                socket.emit('waiting');
            }
        } else {
            // No one waiting, add to queue
            waitingUsers.push(socket.id);
            socket.emit('waiting');
        }
    });

    socket.on('offer', (offer) => {
        const partnerId = activeConnections.get(socket.id);
        if (partnerId) {
            io.to(partnerId).emit('offer', offer);
        }
    });

    socket.on('answer', (answer) => {
        const partnerId = activeConnections.get(socket.id);
        if (partnerId) {
            io.to(partnerId).emit('answer', answer);
        }
    });

    socket.on('ice-candidate', (candidate) => {
        const partnerId = activeConnections.get(socket.id);
        if (partnerId) {
            io.to(partnerId).emit('ice-candidate', candidate);
        }
    });

    socket.on('chat-message', (message) => {
        const partnerId = activeConnections.get(socket.id);
        if (partnerId) {
            io.to(partnerId).emit('chat-message', message);
        }
    });

    socket.on('disconnect-partner', () => {
        disconnectPartner(socket);
    });

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
        disconnectPartner(socket);
        waitingUsers = waitingUsers.filter(id => id !== socket.id);
        broadcastOnlineCount();
    });
});

function disconnectPartner(socket) {
    const partnerId = activeConnections.get(socket.id);
    if (partnerId) {
        // Notify partner
        io.to(partnerId).emit('partner-disconnected');
        
        // Remove connections
        activeConnections.delete(socket.id);
        activeConnections.delete(partnerId);
    }
}

function broadcastOnlineCount() {
    const count = io.engine.clientsCount;
    io.emit('online-count', count);
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

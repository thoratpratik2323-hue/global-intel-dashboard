import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import os from 'os';
import fs from 'fs';
import path from 'path';

const app = express();
app.use(cors());

// --- PERSISTENCE LAYER ---
const DB_FILE = 'devices.json';

// Load devices from disk or start empty
let devices = {};
if (fs.existsSync(DB_FILE)) {
    try {
        devices = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
        console.log(`📂 Loaded ${Object.keys(devices).length} devices from history.`);
    } catch (e) {
        console.error("Error loading database", e);
    }
}

function saveDatabase() {
    fs.writeFileSync(DB_FILE, JSON.stringify(devices, null, 2));
}
// -------------------------

function getLocalIp() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    return 'localhost';
}

const localIp = getLocalIp();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: { origin: "*", methods: ["GET", "POST"] }
});

io.on('connection', (socket) => {
    // socket.handshake.query can allow passing ID on connection, 
    // but we'll stick to our updateLocation flow for simplicity.

    socket.emit('serverInfo', { ip: localIp });

    // Send ALl known devices (Online + Offline) immediately
    socket.emit('devicesUpdate', Object.values(devices));

    socket.on('updateLocation', (data) => {
        // data = { id: 'iPhone', lat: ..., lng: ... }

        // Update or Create
        devices[data.id] = {
            ...devices[data.id], // Keep old data (like name/icon preference if we had it)
            ...data,
            lastSeen: new Date(),
            status: 'online',
            socketId: socket.id
        };

        saveDatabase();
        io.emit('devicesUpdate', Object.values(devices));
    });

    socket.on('disconnect', () => {
        // Find device by socketID and mark offline
        const deviceId = Object.keys(devices).find(id => devices[id].socketId === socket.id);
        if (deviceId) {
            devices[deviceId].status = 'offline';
            devices[deviceId].lastSeen = new Date();
            saveDatabase();
            io.emit('devicesUpdate', Object.values(devices));
            console.log(`Device ${deviceId} went OFFLINE.`);
        }
    });
});

const PORT = 3001;
httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`📡 PERSISTENT TRACKING SERVER RUNNING`);
    console.log(`💾 Data saved to: ${path.resolve(DB_FILE)}`);
});

// Multiplayer server: room codes in MongoDB (3-minute TTL) + Socket.IO relay.
require('dotenv').config();
const path = require('path');
const crypto = require('crypto');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');
const { MongoClient } = require('mongodb');

const PORT = process.env.PORT || 3000;
const TTL = (+process.env.ROOM_TTL_SECONDS || 180) * 1000;
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O/1/I/L
const genCode = () => Array.from({ length: 6 }, () => ALPHABET[crypto.randomInt(ALPHABET.length)]).join('');
const num = v => typeof v === 'number' && isFinite(v);

async function openRooms() {
  const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
  await client.connect();
  const rooms = client.db(process.env.DB_NAME || 'carsim').collection('rooms');
  // Mongo deletes a document once its expiresAt time has passed (checked about every 60 s)
  await rooms.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  return rooms;
}

function createApp(rooms) {
  const app = express();
  const server = http.createServer(app);
  const io = new Server(server, { maxHttpBufferSize: 1e4 });
  app.use(express.json({ limit: '1kb' }));
  app.use(express.static(path.join(__dirname, 'public')));
  const results = new Map(); // room code -> role of the player who finished first
  app.get('/', (_, res) => res.redirect('/car.html'));

  // create a room: random code saved in MongoDB with a 3 minute expiry
  app.post('/api/rooms', async (req, res) => {
    try {
      const b = req.body || {};
      const track = [1, 2, 3].includes(+b.track) ? +b.track : 1;
      const laps = Math.min(5, Math.max(1, parseInt(b.laps) || 3));
      for (let i = 0; i < 8; i++) {
        const code = genCode(), now = Date.now();
        try {
          await rooms.insertOne({ _id: code, createdAt: new Date(now), expiresAt: new Date(now + TTL), guestJoined: false, track, laps });
          return res.json({ code, expiresAt: now + TTL });
        } catch (e) { if (e.code !== 11000) throw e; } // duplicate code, try another
      }
      res.status(500).json({ error: 'Could not allocate a room code' });
    } catch (e) { console.error(e); res.status(500).json({ error: 'Database error' }); }
  });

  io.on('connection', socket => {
    let code = null, role = null;

    // role 'host' = the creator, 'guest' = the person typing the code
    socket.on('room:join', async (msg, ack) => {
      ack = typeof ack === 'function' ? ack : () => {};
      try {
        const c = String(msg && msg.code || '').toUpperCase().trim();
        if (!/^[A-Z0-9]{6}$/.test(c)) return ack({ ok: false, error: 'Invalid room code' });
        if (code) return ack({ ok: false, error: 'Already in a room' });
        const now = new Date();
        let doc;
        if (msg.role === 'host') {
          doc = await rooms.findOne({ _id: c, expiresAt: { $gt: now }, hostJoined: { $ne: true } });
          if (!doc) return ack({ ok: false, error: 'Room not found or expired' });
          await rooms.updateOne({ _id: c }, { $set: { hostJoined: true } });
        } else {
          // verify code exists, is not expired and has no guest yet - atomically
          const r = await rooms.findOneAndUpdate(
            { _id: c, expiresAt: { $gt: now }, hostJoined: true, guestJoined: false },
            { $set: { guestJoined: true, guestAt: now } }, { returnDocument: 'after' });
          doc = r && (r.value !== undefined ? r.value : r);
          if (!doc) return ack({ ok: false, error: 'Room not found, expired or already full' });
        }
        code = c; role = msg.role === 'host' ? 'host' : 'guest';
        socket.join(code);
        if (role === 'guest') socket.to(code).emit('peer:joined');
        ack({ ok: true, role, track: doc.track || 1, laps: doc.laps || 3, ttl: Math.max(0, doc.expiresAt.getTime() - Date.now()) });
        // both players are in: start the 5 second countdown on both screens
        if (role === 'guest') setTimeout(() => io.to(c).emit('race:countdown', { ms: 5000 }), 600);
      } catch (e) { console.error(e); ack({ ok: false, error: 'Server error' }); }
    });

    // relay this player's state to the other player (latest value wins, so volatile)
    socket.on('state', s => {
      if (!code || !s || !num(s.x) || !num(s.z) || !num(s.yaw)) return;
      socket.to(code).volatile.emit('state', s);
    });

    // first player to report the finish line wins; both players get the result
    socket.on('race:finish', s => {
      if (!code || results.has(code)) return;
      results.set(code, role);
      io.to(code).emit('race:result', { winner: role, time: s && num(s.time) ? s.time : 0 });
    });

    socket.on('ping2', cb => typeof cb === 'function' && cb()); // latency probe

    // when either player leaves, the room is closed and the other player is disconnected too
    socket.on('disconnect', async () => {
      if (!code) return;
      const c = code; code = null;
      socket.to(c).emit('peer:left');
      setTimeout(() => io.in(c).disconnectSockets(true), 200);
      results.delete(c);
      try { await rooms.deleteOne({ _id: c }); } catch (e) { console.error(e); }
    });
  });
  return server;
}

module.exports = { createApp };

if (require.main === module) {
  openRooms()
    .then(rooms => createApp(rooms).listen(PORT, () => console.log('Driving sim on http://localhost:' + PORT)))
    .catch(e => { console.error('MongoDB connection failed:', e.message); process.exit(1); });
}

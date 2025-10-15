#!/usr/bin/env node

/**
 * Backfill Rocket.Chat subscriptions for course rooms.
 * - For every room whose name starts with `course-`, ensure each user listed in
 *   room.uids/usernames has a matching document in rocketchat_subscription.
 * - This is safe to run multiple times (upsert).
 */

const { Client } = require('ssh2');
const { MongoClient } = require('mongodb');
const net = require('net');
const fs = require('fs');

const CONFIG = {
  ssh: {
    host: '54.201.68.249',
    port: 22,
    username: 'ubuntu',
    privateKeyPath: 'C:\\Users\\Irene\\xlearnedu_west2.pem',
    passphrase: '88888888'
  },
  mongodb: {
    remoteHost: '127.0.0.1',
    remotePort: 27017,
    database: 'rocketchat'
  }
};

async function withMongoViaSSH(run) {
  const sshClient = new Client();
  let localServer;
  let localPort;
  let mongoClient;
  try {
    await new Promise((resolve, reject) => {
      sshClient
        .on('ready', () => {
          localServer = net
            .createServer((socket) => {
              sshClient.forwardOut(
                '127.0.0.1',
                0,
                CONFIG.mongodb.remoteHost,
                CONFIG.mongodb.remotePort,
                (err, stream) => {
                  if (err) {
                    console.error('forwardOut error', err);
                    socket.end();
                    return;
                  }
                  socket.pipe(stream).pipe(socket);
                }
              );
            })
            .listen(0, '127.0.0.1', () => {
              localPort = localServer.address().port;
              resolve();
            })
            .on('error', reject);
        })
        .on('error', reject)
        .connect({
          host: CONFIG.ssh.host,
          port: CONFIG.ssh.port,
          username: CONFIG.ssh.username,
          privateKey: fs.readFileSync(CONFIG.ssh.privateKeyPath),
          passphrase: CONFIG.ssh.passphrase
        });
    });

    const mongoUrl = `mongodb://127.0.0.1:${localPort}/${CONFIG.mongodb.database}?directConnection=true`;
    mongoClient = new MongoClient(mongoUrl);
    await mongoClient.connect();
    await run(mongoClient);
  } finally {
    if (mongoClient) await mongoClient.close();
    if (localServer) localServer.close();
    sshClient.end();
  }
}

function sanitizeUsername(username) {
  return (username || '')
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '_');
}

async function backfill(client) {
  const db = client.db(CONFIG.mongodb.database);
  const rooms = db.collection('rocketchat_room');
  const users = db.collection('users');
  const subs = db.collection('rocketchat_subscription');

  const cursor = rooms.find({ name: { $regex: /^course-/ } }, { projection: { _id: 1, name: 1, fname: 1, t: 1, uids: 1, usernames: 1 } });
  let processedRooms = 0;
  let upserts = 0;

  while (await cursor.hasNext()) {
    const room = await cursor.next();
    processedRooms++;
    const t = room.t || 'c';
    const name = room.name;
    const fname = room.fname || name;
    const now = new Date();

    const uids = Array.isArray(room.uids) ? room.uids : [];
    const usernames = Array.isArray(room.usernames) ? room.usernames : [];

    // Map by index; if counts mismatch, we'll look up by id only
    for (let i = 0; i < Math.max(uids.length, usernames.length); i++) {
      const uid = uids[i];
      const unameRaw = usernames[i];

      if (!uid) continue;
      const user = await users.findOne({ _id: uid }, { projection: { _id: 1, username: 1 } });
      const username = sanitizeUsername(user?.username || unameRaw);

      const filter = { rid: room._id, 'u._id': uid };

      // Step 1: try update only (no upsert) to refresh existing subscription
      const updateExisting = {
        $set: {
          name,
          fname,
          open: true,
          _updatedAt: now,
          'u.username': username
        }
      };
      let res = await subs.updateOne(filter, updateExisting, { upsert: false });
      if (res.matchedCount === 0) {
        // Step 2: insert via upsert with full document in $setOnInsert
        const insertUpdate = {
          $setOnInsert: {
            rid: room._id,
            t,
            name,
            fname,
            u: { _id: uid, username },
            open: true,
            alert: false,
            unread: 0,
            ts: now,
            ls: new Date(0),
            _updatedAt: now,
            roles: []
          }
        };
        res = await subs.updateOne(filter, insertUpdate, { upsert: true });
      }
      if (res.upsertedId || res.modifiedCount) upserts++;
      console.log(`[sub] room=${room._id} user=${uid} upserted=${!!res.upsertedId} modified=${res.modifiedCount}`);
    }
  }

  console.log(`Done. rooms=${processedRooms}, sub-writes=${upserts}`);
}

withMongoViaSSH(backfill).catch((e) => {
  console.error('Backfill failed:', e);
  process.exit(1);
});



import { Router } from "express";
import fetch from "node-fetch";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
// Load environment variables
dotenv.config({ path: "../.env.local" });
const RC_URL = process.env.RC_URL;
const RC_ADMIN_ID = process.env.RC_ADMIN_ID;
const RC_ADMIN_PAT = process.env.RC_ADMIN_PAT;
const r = Router();
const j = (res) => res.json();
// Simple file-based credential storage (replace with your database in production)
const CREDENTIALS_FILE = path.join(process.cwd(), 'rc_credentials.json');
// Load existing credentials
let userCredentials = {};
try {
    if (fs.existsSync(CREDENTIALS_FILE)) {
        userCredentials = JSON.parse(fs.readFileSync(CREDENTIALS_FILE, 'utf8'));
    }
}
catch (e) {
    console.log('Creating new credentials file');
}
// Save credentials to file
function saveCredentials() {
    try {
        fs.writeFileSync(CREDENTIALS_FILE, JSON.stringify(userCredentials, null, 2));
    }
    catch (e) {
        console.error('Failed to save credentials:', e);
    }
}
r.post("/bootstrap", async (req, res, next) => {
    try {
        const { email, password } = req.body;
        // Console logging for testing - login attempt
        console.log('=== RC LOGIN REQUEST ===');
        console.log('Email:', email);
        console.log('Password:', password ? 'PROVIDED' : 'NOT PROVIDED');
        console.log('=======================');
        if (!email || !password) {
            return res.status(400).json({ error: "Email and password are required" });
        }
        // Try to log in with email and password
        const loginResp = await fetch(`${RC_URL}/api/v1/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });
        if (!loginResp.ok) {
            const errorText = await loginResp.text();
            console.log('❌ RC Login failed:', loginResp.status, errorText);
            return res.status(401).json({ error: "Invalid email or password" });
        }
        const loginData = await loginResp.json();
        req.session.rc = {
            userId: loginData.data.userId,
            authToken: loginData.data.authToken
        };
        // Console logging for testing - login success
        console.log('=== RC LOGIN SUCCESS ===');
        console.log('User ID:', loginData.data.userId);
        console.log('Auth Token:', loginData.data.authToken ? 'SET' : 'NOT SET');
        console.log('Username:', loginData.data.me?.username || 'Unknown');
        console.log('=======================');
        res.json({
            success: true,
            user: {
                id: loginData.data.userId,
                username: loginData.data.me?.username,
                email: loginData.data.me?.emails?.[0]?.address
            }
        });
    }
    catch (e) {
        next(e);
    }
});
r.get("/rooms", async (req, res, next) => {
    try {
        const { userId, authToken } = req.session.rc;
        const data = await fetch(`${RC_URL}/api/v1/channels.list.joined`, {
            headers: { "X-User-Id": userId, "X-Auth-Token": authToken }
        }).then(j);
        // Console logging for testing - channel information
        console.log('=== CHANNELS RETRIEVED ===');
        console.log('User ID:', userId);
        console.log('Total channels:', data.channels?.length || 0);
        console.log('Channels:', data);
        if (data.channels && data.channels.length > 0) {
            console.log('Channel details:');
            data.channels.forEach((channel, index) => {
                console.log(`  ${index + 1}. Name: "${channel.name || channel.fname}"`);
                console.log(`     ID: ${channel._id}`);
                console.log(`     Type: ${channel.t || 'unknown'}`);
                console.log(`     Members: ${channel.usersCount || 'unknown'}`);
                console.log(`     Last Message: ${channel.lm ? new Date(channel.lm).toLocaleString() : 'none'}`);
                console.log('     ---');
            });
        }
        else {
            console.log('No channels found for this user');
        }
        console.log('==========================');
        res.json(data);
    }
    catch (e) {
        next(e);
    }
});
r.get("/rooms/:rid/messages", async (req, res, next) => {
    try {
        const { userId, authToken } = req.session.rc;
        const { rid } = req.params;
        const data = await fetch(`${RC_URL}/api/v1/channels.history?roomId=${rid}&count=50`, {
            headers: { "X-User-Id": userId, "X-Auth-Token": authToken }
        }).then(j);
        // Console logging for testing - message information
        // console.log('=== MESSAGES RETRIEVED ===');
        // console.log('Room ID:', rid);
        // console.log('User ID:', userId);
        // console.log('Total messages:', data.messages?.length || 0);
        if (data.messages && data.messages.length > 0) {
            // console.log('Recent messages:');
            data.messages.slice(0, 5).forEach((msg, index) => {
                // console.log(`  ${index + 1}. From: ${msg.u?.username || 'unknown'}`);
                // console.log(`     Text: "${msg.msg?.substring(0, 100)}${msg.msg?.length > 100 ? '...' : ''}"`);
                // console.log(`     Time: ${new Date(msg.ts).toLocaleString()}`);
                // console.log(`     ID: ${msg._id}`);
                // console.log('     ---');
            });
        }
        else {
            // console.log('No messages found in this room');
        }
        // console.log('==========================');
        res.json(data);
    }
    catch (e) {
        next(e);
    }
});
r.post("/rooms/:rid/message", async (req, res, next) => {
    try {
        const { userId, authToken } = req.session.rc;
        const { rid } = req.params;
        const { text } = req.body;
        const data = await fetch(`${RC_URL}/api/v1/chat.postMessage`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-User-Id": userId, "X-Auth-Token": authToken
            },
            body: JSON.stringify({ roomId: rid, text })
        }).then(j);
        // Console logging for testing - message sending
        console.log('=== MESSAGE SENT ===');
        console.log('Room ID:', rid);
        console.log('User ID:', userId);
        console.log('Message text:', text);
        console.log('Send success:', data.success || false);
        console.log('Message ID:', data.message?._id || 'unknown');
        console.log('Timestamp:', data.message?.ts ? new Date(data.message.ts).toLocaleString() : 'unknown');
        console.log('===================');
        res.json(data);
    }
    catch (e) {
        next(e);
    }
});
r.post("/channels/create", async (req, res, next) => {
    try {
        const { userId, authToken } = req.session.rc;
        const { name, description, type, readOnly, members } = req.body;
        // Console logging for testing - channel creation
        console.log('=== CHANNEL CREATE REQUEST ===');
        console.log('User ID:', userId);
        console.log('Channel name:', name);
        console.log('Channel type:', type || 'public');
        console.log('Description:', description || 'none');
        console.log('Read only:', readOnly || false);
        console.log('Members:', members?.length || 0);
        console.log('===============================');
        if (!name) {
            return res.status(400).json({ error: "Channel name is required" });
        }
        // Create the channel using Rocket.Chat API
        const createData = await fetch(`${RC_URL}/api/v1/channels.create`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-User-Id": userId,
                "X-Auth-Token": authToken
            },
            body: JSON.stringify({
                name: name.toLowerCase().replace(/[^a-z0-9-_]/g, ''), // Sanitize channel name
                description: description || '',
                readOnly: readOnly || false,
                members: members || []
            })
        }).then(j);
        // Console logging for testing - channel creation result
        console.log('=== CHANNEL CREATE RESULT ===');
        console.log('Success:', createData.success || false);
        console.log('Channel ID:', createData.channel?._id || 'unknown');
        console.log('Channel name:', createData.channel?.name || 'unknown');
        console.log('Error:', createData.error || 'none');
        console.log('==============================');
        if (!createData.success) {
            return res.status(400).json({
                error: createData.error || 'Failed to create channel',
                details: createData.errorType || 'Unknown error'
            });
        }
        res.json({
            success: true,
            channel: createData.channel,
            message: 'Channel created successfully'
        });
    }
    catch (e) {
        console.error('❌ Channel creation error:', e);
        next(e);
    }
});
// Health check endpoint to test RC server connectivity
r.get("/health", async (req, res, next) => {
    try {
        console.log('=== TESTING RC SERVER CONNECTION ===');
        console.log('RC_URL:', RC_URL);
        console.log('RC_ADMIN_ID:', RC_ADMIN_ID);
        console.log('RC_ADMIN_PAT:', RC_ADMIN_PAT ? 'SET' : 'NOT SET');
        // Test basic connectivity to RC server
        const response = await fetch(`${RC_URL}/api/info`, {
            headers: { "X-User-Id": RC_ADMIN_ID, "X-Auth-Token": RC_ADMIN_PAT }
        });
        if (!response.ok) {
            console.log('❌ RC Server connection failed:', response.status, response.statusText);
            return res.status(500).json({
                connected: false,
                error: `RC server responded with ${response.status}: ${response.statusText}`,
                url: RC_URL
            });
        }
        const data = await response.json();
        console.log('✅ RC Server connection successful!');
        console.log('Server version:', data.version);
        console.log('Server info:', data.info?.nodeVersion ? `Node ${data.info.nodeVersion}` : 'Unknown');
        console.log('====================================');
        res.json({
            connected: true,
            server: {
                version: data.version,
                url: RC_URL,
                nodeVersion: data.info?.nodeVersion
            }
        });
    }
    catch (e) {
        console.log('❌ RC Server connection error:', e.message);
        console.log('====================================');
        res.status(500).json({
            connected: false,
            error: e.message,
            url: RC_URL
        });
    }
});
export default r;
//# sourceMappingURL=chatProxy.js.map
import { Router, Request, Response, NextFunction } from "express";
import fetch from "node-fetch";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";

// Load environment variables
dotenv.config({ path: "../.env.local" });

const RC_URL = process.env.RC_URL!;
const RC_ADMIN_ID = process.env.RC_ADMIN_ID!;
const RC_ADMIN_PAT = process.env.RC_ADMIN_PAT!;

const r = Router();
const j = (res: any) => res.json();

// Simple file-based credential storage (replace with your database in production)
const CREDENTIALS_FILE = path.join(process.cwd(), 'rc_credentials.json');

// Load existing credentials
let userCredentials: Record<string, string> = {};
try {
  if (fs.existsSync(CREDENTIALS_FILE)) {
    userCredentials = JSON.parse(fs.readFileSync(CREDENTIALS_FILE, 'utf8'));
  }
} catch (e) {
  console.log('Creating new credentials file');
}

// Save credentials to file
function saveCredentials() {
  try {
    fs.writeFileSync(CREDENTIALS_FILE, JSON.stringify(userCredentials, null, 2));
  } catch (e) {
    console.error('Failed to save credentials:', e);
  }
}

// Get or generate password for user
function getUserPassword(username: string): string {
  if (userCredentials[username]) {
    return userCredentials[username];
  }
  
  // Generate new password for first-time user
  const newPassword = `lms_${username}_${Date.now()}_${Math.random().toString(36).substring(2)}`;
  userCredentials[username] = newPassword;
  saveCredentials();
  return newPassword;
}

r.post("/bootstrap", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { username, name, email } = req.body;
    
    // Input validation
    if (!username || !name || !email) {
      return res.status(400).json({ error: "Missing required fields: username, name, email" });
    }

    // Check if user already has a session
    if ((req.session as any).rc?.userId) {
      return res.json({ ok: true, existing: true });
    }

    // Get stored password or generate new one for first-time users
    const userPassword = getUserPassword(username);

    // 1) Check if RC user exists
    const info = await fetch(`${RC_URL}/api/v1/users.info?username=${encodeURIComponent(username)}`, {
      headers: { "X-User-Id": RC_ADMIN_ID, "X-Auth-Token": RC_ADMIN_PAT }
    });
    
    const userExists = info.ok;
    
    if (!userExists) {
      // Auto-register new user with their stored/generated password
      console.log(`Auto-registering new user: ${username}`);
      const createResult = await fetch(`${RC_URL}/api/v1/users.create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-User-Id": RC_ADMIN_ID,
          "X-Auth-Token": RC_ADMIN_PAT
        },
        body: JSON.stringify({ username, name, email, password: userPassword })
      }).then(j);
      
      if (!createResult.success) {
        return res.status(400).json({ error: "Failed to auto-register user in Rocket.Chat" });
      }
      
      console.log(`Successfully auto-registered RC user: ${username}`);
    }

    // 2) Login with stored credentials (works for both new and existing users)
    const login = await fetch(`${RC_URL}/api/v1/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user: username, password: userPassword })
    }).then(j);
    
    if (login.status !== 'success') {
      return res.status(401).json({ error: "Failed to authenticate with Rocket.Chat" });
    }

    req.session.rc = {
      userId: login.data.userId,
      authToken: login.data.authToken
    };
    
    // Console logging for testing - user information
    console.log('=== USER LOGIN SUCCESS ===');
    console.log('Username:', username);
    console.log('Name:', name);
    console.log('Email:', email);
    console.log('RC User ID:', login.data.userId);
    console.log('RC Auth Token:', login.data.authToken?.substring(0, 20) + '...');
    console.log('User was auto-registered:', !userExists);
    console.log('============================');
    
    res.json({ ok: true });
  } catch (e) { next(e); }
});

r.get("/rooms", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId, authToken } = (req.session as any).rc;
    const data = await fetch(`${RC_URL}/api/v1/channels.list.joined`, {
      headers: { "X-User-Id": userId, "X-Auth-Token": authToken }
    }).then(j);
    
    // Console logging for testing - channel information
    console.log('=== CHANNELS RETRIEVED ===');
    console.log('User ID:', userId);
    console.log('Total channels:', data.channels?.length || 0);
    
    if (data.channels && data.channels.length > 0) {
      console.log('Channel details:');
      data.channels.forEach((channel: any, index: number) => {
        console.log(`  ${index + 1}. Name: "${channel.name || channel.fname}"`)
        console.log(`     ID: ${channel._id}`);
        console.log(`     Type: ${channel.t || 'unknown'}`);
        console.log(`     Members: ${channel.usersCount || 'unknown'}`);
        console.log(`     Last Message: ${channel.lm ? new Date(channel.lm).toLocaleString() : 'none'}`);
        console.log('     ---');
      });
    } else {
      console.log('No channels found for this user');
    }
    console.log('==========================');
    
    res.json(data);
  } catch (e) { next(e); }
});

r.get("/rooms/:rid/messages", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId, authToken } = (req.session as any).rc;
    const { rid } = req.params;
    const data = await fetch(`${RC_URL}/api/v1/channels.history?roomId=${rid}&count=50`, {
      headers: { "X-User-Id": userId, "X-Auth-Token": authToken }
    }).then(j);
    
    // Console logging for testing - message information
    console.log('=== MESSAGES RETRIEVED ===');
    console.log('Room ID:', rid);
    console.log('User ID:', userId);
    console.log('Total messages:', data.messages?.length || 0);
    
    if (data.messages && data.messages.length > 0) {
      console.log('Recent messages:');
      data.messages.slice(0, 5).forEach((msg: any, index: number) => {
        console.log(`  ${index + 1}. From: ${msg.u?.username || 'unknown'}`);
        console.log(`     Text: "${msg.msg?.substring(0, 100)}${msg.msg?.length > 100 ? '...' : ''}"`);
        console.log(`     Time: ${new Date(msg.ts).toLocaleString()}`);
        console.log(`     ID: ${msg._id}`);
        console.log('     ---');
      });
    } else {
      console.log('No messages found in this room');
    }
    console.log('==========================');
    
    res.json(data);
  } catch (e) { next(e); }
});

r.post("/rooms/:rid/message", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId, authToken } = (req.session as any).rc;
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
  } catch (e) { next(e); }
});

// Health check endpoint to test RC server connectivity
r.get("/health", async (req: Request, res: Response, next: NextFunction) => {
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
    
    const data = await response.json() as any;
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
  } catch (e: any) {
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

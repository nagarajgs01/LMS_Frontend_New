// src/features/chat/api/chatClient.ts
const BASE = import.meta.env.VITE_APP_CHAT_BASE || '/api/chat';

export async function bootstrap(user:{username:string;name:string;email:string}) {
  await fetch(`${BASE}/bootstrap`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(user) });
}
export async function listRooms() {
  return fetch(`${BASE}/rooms`).then(r=>r.json());
}
export async function roomMessages(rid:string) {
  return fetch(`${BASE}/rooms/${rid}/messages`).then(r=>r.json());
}
export async function sendMessage(rid:string, text:string, tmid?:string) {
  return fetch(`${BASE}/rooms/${rid}/message`, {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ text, tmid })
  }).then(r=>r.json());
}
// Commented out existing chat implementation - preserving for future reference
import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import SidebarList from './sidebarList';
import { CHAT_SECTION_MAP } from '../../constants/chatSectionMap';
import AnnouncementManager from 'src/sections/chat/announcement-main-component';
import { useAuth } from '../../contexts/AuthContext';

// --- NEW: optional types (safe to inline) ---
// type RcRoom = { _id: string; name: string; fname?: string };
// type RcMessage = { _id: string; msg: string; ts: string; u?: { username?: string } };

// --- NEW: small RC client that talks to your backend proxy (/api/chat/*) ---
const CHAT_API_BASE = '/api/chat';
// async function rcBootstrap(user: { email: string; password: string }) {
async function rcBootstrap(user) {
  const response = await fetch(`${CHAT_API_BASE}/bootstrap`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: user.email, password: user.password }),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Login failed');
  }
  
  return response.json();
}
// async function rcListRooms(): Promise<{ channels?: RcRoom[] }> {
async function rcListRooms() {
  return fetch(`${CHAT_API_BASE}/rooms`).then((r) => r.json());
}
// async function rcRoomMessages(rid: string): Promise<{ messages?: RcMessage[] }> {
async function rcRoomMessages(rid) {
  return fetch(`${CHAT_API_BASE}/rooms/${rid}/messages`).then((r) => r.json());
}
// async function rcSendMessage(rid: string, text: string) {
async function rcSendMessage(rid, text) {
  return fetch(`${CHAT_API_BASE}/rooms/${rid}/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  }).then((r) => r.json());
}

// Helper function to render different message types
function renderMessageContent(message) {
  // Handle file attachments
  if (message.file) {
    const fileUrl = message.file.url || message.attachments?.[0]?.title_link;
    const fileName = message.file.name || message.attachments?.[0]?.title || 'File';
    const fileType = message.file.type || message.attachments?.[0]?.type;
    
    if (fileType?.startsWith('image/')) {
      return (
        <div className="mt-2">
          <img 
            src={fileUrl} 
            alt={fileName}
            className="max-w-xs max-h-64 rounded-lg border"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'block';
            }}
          />
          <div style={{display: 'none'}} className="text-blue-600 underline">
            📁 {fileName}
          </div>
        </div>
      );
    } else {
      return (
        <div className="mt-2">
          <a 
            href={fileUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-blue-600 underline flex items-center gap-2"
          >
            📁 {fileName}
          </a>
        </div>
      );
    }
  }
  
  // Handle attachments array
  if (message.attachments && message.attachments.length > 0) {
    return (
      <div>
        {message.msg && <div className="mb-2">{message.msg}</div>}
        {message.attachments.map((attachment, index) => {
          if (attachment.image_url) {
            return (
              <div key={index} className="mt-2">
                <img 
                  src={attachment.image_url} 
                  alt={attachment.title || 'Image'}
                  className="max-w-xs max-h-64 rounded-lg border"
                />
                {attachment.title && <div className="text-sm text-gray-600 mt-1">{attachment.title}</div>}
              </div>
            );
          } else if (attachment.title_link) {
            return (
              <div key={index} className="mt-2">
                <a 
                  href={attachment.title_link} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-600 underline"
                >
                  📁 {attachment.title || 'File'}
                </a>
              </div>
            );
          }
          return null;
        })}
      </div>
    );
  }
  
  // Handle emoji reactions (if message is just emoji)
  if (message.msg && /^[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]+$/u.test(message.msg.trim())) {
    return <div className="text-2xl">{message.msg}</div>;
  }
  
  // Handle regular text messages (preserve emojis in text)
  if (message.msg) {
    return <div>{message.msg}</div>;
  }
  
  // Handle system messages or messages without content
  if (message.t) {
    return <div className="text-gray-500 italic">System message: {message.t}</div>;
  }
  
  return <div className="text-gray-400 italic">Message content not available</div>;
}

// --- NEW: native Rocket.Chat pane (no iframe) ---
function RocketChatPane({ selectedChatSectionParams }) {
  console.log('🎨 RocketChatPane component rendered!');
  
  // const [rooms, setRooms] = useState<RcRoom[]>([]);
  const [rooms, setRooms] = useState([]);
  // const [rid, setRid] = useState<string | undefined>();
  const [rid, setRid] = useState();
  // const [messages, setMessages] = useState<RcMessage[]>([]);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  // const [error, setError] = useState<string | null>(null);
  const [error, setError] = useState(null);

  // Get the actual authenticated user from your LMS
  const { user: authUser } = useAuth();
  
  // Use real user data or fallback to guest
  const appUser = authUser ? {
    email: authUser.email || 'user@example.com',
    password: authUser.password || 'defaultpassword' // You'll need to get the actual password from your auth system
  } : { email: 'guest@example.com', password: 'guestpassword' };

  // Get selected room ID from sidebar
  const selectedRoomId = selectedChatSectionParams?.label?.[0];
  const selectedRoomName = selectedChatSectionParams?.label?.[1];

  // Bootstrap RC session and load rooms once
  useEffect(() => {
    let cancelled = false;
    console.log('🚀 RocketChatPane useEffect triggered');
    console.log('👤 App User:', appUser);
    
    const initializeRocketChat = async () => {
      try {
        setLoading(true);
        console.log('⏳ Starting initialization process...');
        
        // Don't initialize if no user data available
        if (!appUser.email || appUser.email === 'guest@example.com') {
          setError('User email not found');
          setLoading(false);
          return;
        }

        console.log('User already authenticated with Rocket.Chat');
        
        // Load rooms using chatproxy
        await loadRoomsFromProxy();
        console.log('Rooms loaded successfully from chatproxy');
        
      } catch (err) {
        console.error('Failed to initialize Rocket.Chat:', err);
        setError('Failed to connect to chat service');
      } finally {
        setLoading(false);
      }
    };

    initializeRocketChat();
  }, []);

  // Set room ID when selected from sidebar
  useEffect(() => {
    if (selectedRoomId) {
      console.log('🎯 Setting room from sidebar selection:', selectedRoomId, selectedRoomName);
      setRid(selectedRoomId);
    }
  }, [selectedRoomId, selectedRoomName]);

  const loadRoomsFromProxy = async () => {
    try {
      console.log('🔄 Calling chatproxy to fetch rooms...');
      const response = await axios.get('/api/chat/rooms');
      console.log('📋 Chatproxy rooms response:', response.data);
      
      const list = response.data.channels ?? [];
      console.log('🏠 All rooms from chatproxy:', list);
      
      setRooms(list);
      if (list[0]?._id) {
        console.log('🎯 Setting default room:', list[0]._id);
        setRid(list[0]._id);
      }
      setError(null);
      console.log('✅ Chatproxy rooms loaded successfully!');
    } catch (e) {
      console.error('❌ Chatproxy rooms loading error:', e);
      setError(e?.message || 'Failed to load rooms from chatproxy.');
    }
  };


  // Poll messages for the selected room
  useEffect(() => {
    if (!rid) return;
    let stop = false;
    const tick = async () => {
      if (stop) return;
      try {
        const r = await rcRoomMessages(rid);
        if (!stop) setMessages(r.messages ?? []);
      } catch (e) {
        // swallow to keep polling
      } finally {
        if (!stop) setTimeout(tick, 3000); // 3s
      }
    };
    tick();
    return () => {
      stop = true;
    };
  }, [rid]);

  // const onSend = async (e: React.FormEvent) => {
  const onSend = async (e) => {
    e.preventDefault();
    if (!rid || !text.trim()) return;
    const t = text.trim();
    setText('');
    // optimistic UX
    setMessages((prev) => [
      { _id: `tmp-${Date.now()}`, msg: t, ts: new Date().toISOString(), u: { username: appUser.email?.split('@')[0] || 'user' } },
      ...prev,
    ]);
    try {
      await rcSendMessage(rid, t);
    } catch (e) {
      setError('Failed to send. Check connection.');
    }
  };

  return (
    <div className="flex w-full h-full">
      {/* Full width: messages + composer (rooms list removed - using sidebar instead) */}
      <div className="flex-1 flex flex-col">
        <div className="border-b border-slate-200 px-4 py-3">
          <div className="font-semibold">
            {selectedRoomName || 'Select a room from sidebar'}
          </div>
          {error && <div className="text-sm text-red-600 mt-1">{error}</div>}
        </div>

        <div className="flex-1 overflow-auto p-4">
          {loading ? (
            <div className="text-slate-500">Connecting…</div>
          ) : (
            messages
              .slice()
              .reverse()
              .map((m) => (
                <div key={m._id} className="mb-3">
                  <div className="text-sm">
                    <b>@{m.u?.username ?? 'user'}</b>{' '}
                    <span className="text-slate-400">{new Date(m.ts).toLocaleTimeString()}</span>
                  </div>
                  <div>
                    {renderMessageContent(m)}
                  </div>
                </div>
              ))
          )}
        </div>

        <form onSubmit={onSend} className="border-t border-slate-200 p-3 flex gap-2">
          <input
            className="flex-1 border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
            placeholder="Message…"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700">Send</button>
        </form>
      </div>
    </div>
  );
}

const Chat = () => {
    const [menuOpen, setMenuOpen] = useState(false);
    const dropdownRef = useRef(null);
    const [selectedChatSection, setSelectedChatSection] = useState('ai'); // ai, announcement, course group, group messages, etc
    const [selectedChatSectionParams, setSelectedChatSectionParams] = useState({});
    const [selectedChatType, setSelectedChatType] = useState('Message'); // Message, Members
    const Section = CHAT_SECTION_MAP[selectedChatSection];
    const ContentComponent = Section.content;

    console.log('💬 Chat component - selectedChatSection:', selectedChatSection);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [dropdownRef]);

    return (
        <div className="flex h-[calc(100vh-110px)] text-gray-700">
            <div className="w-72 border border border-[rgba(203,213,224,1)] rounded-l-xl space-y-6">
                <div className="relative">
                    <button
                        className="w-full cursor-pointer flex items-center justify-between bg-gradient-to-r from-sky-300 via-blue-400 to-indigo-400 text-white px-4 py-4 rounded-tl-xl shadow"
                        onClick={() => setMenuOpen((prev) => !prev)}
                    >
                        {selectedChatType}
                        <img src="/icons/chat/arrow-down.png" className="w-4 h-4" />
                    </button>
                    {menuOpen && (
                        <div ref={dropdownRef} className="absolute top-12 w-[80%] left-1/2 -translate-x-1/2 bg-white rounded-md shadow-md z-10">
                            <div className="px-4 py-2 hover:bg-gray-100 cursor-pointer mt-[5px]" onClick={() => { setSelectedChatType('Message'); setMenuOpen(false) }}>Message</div>
                            <div className="px-4 py-2 hover:bg-gray-100 cursor-pointer mb-[5px]" onClick={() => { setSelectedChatType('Members'); setMenuOpen(false) }}>Members</div>
                        </div>
                    )}
                </div>
                <SidebarList chatType={selectedChatType} setSelectedChatSection={setSelectedChatSection} setSelectedChatSectionParams={setSelectedChatSectionParams} />
            </div>

            <div className="flex-1 flex flex-col border-r border-b border-t border-[rgba(203,213,224,1)] rounded-r-xl overflow-y-auto">
                {/* {ContentComponent && <ContentComponent selectedChatSectionParams={selectedChatSectionParams} />} */}
                {/* NEW: Show Rocket.Chat pane when the section key is 'rocketchat'; otherwise fall back to your existing content component */}
                {selectedChatSection === 'rocketchat'
                  ? <RocketChatPane selectedChatSectionParams={selectedChatSectionParams} />
                  : (ContentComponent && <ContentComponent selectedChatSectionParams={selectedChatSectionParams} />)
                }
            </div>
            <AnnouncementManager
                selectedChatSection={selectedChatSection}
                setSelectedChatSection={setSelectedChatSection}
            />
        </div>
    );
}

export default Chat;

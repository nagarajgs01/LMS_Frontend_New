// Commented out existing chat implementation - preserving for future reference
import { useState, useRef, useEffect } from 'react';
import SidebarList from './sidebarList';
import { CHAT_SECTION_MAP } from '../../constants/chatSectionMap';
import AnnouncementManager from 'src/sections/chat/announcement-main-component';
import { useAuth } from '../../contexts/AuthContext';

// --- NEW: optional types (safe to inline) ---
// type RcRoom = { _id: string; name: string; fname?: string };
// type RcMessage = { _id: string; msg: string; ts: string; u?: { username?: string } };

// --- NEW: small RC client that talks to your backend proxy (/api/chat/*) ---
const CHAT_API_BASE = '/api/chat';
// async function rcBootstrap(user: { username: string; name: string; email: string }) {
async function rcBootstrap(user) {
  await fetch(`${CHAT_API_BASE}/bootstrap`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(user),
  });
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

// --- NEW: native Rocket.Chat pane (no iframe) ---
function RocketChatPane() {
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
    username: authUser.username || authUser.email?.split('@')[0] || 'user',
    name: authUser.name || authUser.fullName || 'User',
    email: authUser.email || 'user@example.com'
  } : { username: 'guest', name: 'Guest User', email: 'guest@example.com' };

  // Bootstrap RC session and load rooms once
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        
        // Don't bootstrap if no user data available
        if (!appUser.username || appUser.username === 'guest') {
          setError('Please log in to access chat features');
          setLoading(false);
          return;
        }
        
        await rcBootstrap(appUser);
        const r = await rcListRooms();
        if (cancelled) return;
        const list = r.channels ?? [];
        setRooms(list);
        if (list[0]?._id) setRid(list[0]._id);
        setError(null);
      } catch (e) {
        setError(e?.message || 'Failed to connect to chat.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
      { _id: `tmp-${Date.now()}`, msg: t, ts: new Date().toISOString(), u: { username: appUser.username } },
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
      {/* Left: rooms list (kept minimal, your main sidebar still exists outside) */}
      <div className="hidden md:flex md:flex-col md:w-64 md:border-r md:border-slate-200">
        <div className="px-4 py-3 font-semibold">Rooms</div>
        <div className="flex-1 overflow-auto">
          {rooms.map((r) => (
            <div
              key={r._id}
              className={`px-4 py-2 cursor-pointer hover:bg-slate-50 ${rid === r._id ? 'bg-slate-100 font-medium' : ''}`}
              onClick={() => setRid(r._id)}
            >
              #{r.fname || r.name}
            </div>
          ))}
          {!rooms.length && !loading && <div className="px-4 py-2 text-sm text-slate-500">No rooms joined.</div>}
        </div>
      </div>

      {/* Right: messages + composer */}
      <div className="flex-1 flex flex-col">
        <div className="border-b border-slate-200 px-4 py-3">
          <div className="font-semibold">
            {rooms.find((r) => r._id === rid)?.fname || rooms.find((r) => r._id === rid)?.name || 'Chat'}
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
                  <div>{m.msg}</div>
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
                  ? <RocketChatPane />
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

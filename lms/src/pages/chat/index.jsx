
// Commented out existing chat implementation - preserving for future reference
import { useState, useRef, useEffect } from 'react';
import SidebarList from './sidebarList';
import { CHAT_SECTION_MAP } from '../../constants/chatSectionMap';
import AnnouncementManager from 'src/sections/chat/announcement-main-component';
import { useAuth } from '../../contexts/AuthContext';
import rocketChatAPI from '../../services/rocketChatApi';
import RocketChatAuth from '../../components/RocketChatAuth';

// Helper function to create avatar with first letter
function UserAvatar({ username }) {
  const firstLetter = (username || 'U').charAt(0).toUpperCase();
  
  // Generate consistent color based on username
  const getAvatarColor = (name) => {
    const colors = [
      'bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-red-500', 
      'bg-yellow-500', 'bg-indigo-500', 'bg-pink-500', 'bg-teal-500',
      'bg-orange-500', 'bg-cyan-500', 'bg-lime-500', 'bg-rose-500'
    ];
    
    // Create hash from username for consistent color assignment
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    return colors[Math.abs(hash) % colors.length];
  };
  
  const avatarColor = getAvatarColor(username || 'user');
  
  return (
    <div className={`w-8 h-8 rounded-full ${avatarColor} flex items-center justify-center text-white text-sm font-semibold mr-2`}>
      {firstLetter}
    </div>
  );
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
  const [showAuthModal, setShowAuthModal] = useState(false);
  const messagesEndRef = useRef(null);

  // Get the actual authenticated user from your LMS
  const { user: authUser } = useAuth();
  
  // Use real user data - we'll need to handle authentication differently
  const appUser = authUser ? {
    email: authUser.email || 'user@example.com',
    name: authUser.name || '',
    // Note: We'll need to implement proper RC authentication flow
    // For now, we'll check if already authenticated with RC
  } : null;

  // Get selected room ID from sidebar
  const selectedRoomId = selectedChatSectionParams?.label?.[0];
  const selectedRoomName = selectedChatSectionParams?.label?.[1];

  // Auto-scroll to bottom when messages change
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Scroll to bottom when messages update
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initialize Rocket.Chat connection
  useEffect(() => {
    let cancelled = false;
    console.log('🚀 RocketChatPane useEffect triggered');
    console.log('👤 App User:', appUser);
    
    const initializeRocketChat = async () => {
      try {
        setLoading(true);
        console.log('⏳ Starting initialization process...');
        
        // Check if already authenticated with Rocket.Chat
        if (rocketChatAPI.isAuthenticated()) {
          console.log('✅ Already authenticated with Rocket.Chat');
          // Only load rooms if we don't have them cached
          const cachedRooms = rocketChatAPI.cachedRooms;
          if (!cachedRooms) {
            await loadRoomsDirectly();
          } else {
            console.log('📋 Using cached rooms, skipping API call');
            setRooms(cachedRooms.channels ?? []);
            // Don't auto-select first room - let user choose
          }
        } else if (appUser?.email) {
          // Show authentication modal
          setShowAuthModal(true);
          console.log('❌ Not authenticated with Rocket.Chat - showing auth modal');
        } else {
          setError('User not logged in');
        }
        
      } catch (err) {
        console.error('Failed to initialize Rocket.Chat:', err);
        setError('Failed to connect to chat service');
      } finally {
        setLoading(false);
      }
    };

    initializeRocketChat();
    
    // Only cleanup on actual unmount, not on re-renders
    return () => {
      cancelled = true;
    };
  }, [appUser]);

  // Separate cleanup effect for component unmount
  useEffect(() => {
    return () => {
      console.log('🧹 Component unmounting - stopping all polling');
      rocketChatAPI.disconnectWebSocket();
    };
  }, []);

  // Set room ID when selected from sidebar
  useEffect(() => {
    if (selectedRoomId) {
      console.log('🎯 Setting room from sidebar selection:', selectedRoomId, selectedRoomName);
      setRid(selectedRoomId);
    }
  }, [selectedRoomId, selectedRoomName]);

  const loadRoomsDirectly = async () => {
    try {
      console.log('🔄 Fetching rooms directly from Rocket.Chat...');
      const response = await rocketChatAPI.getRooms();
      console.log('📋 Direct RC rooms response:', response);
      
      const list = response.channels ?? [];
      console.log('🏠 All rooms from RC:', list);
      
      setRooms(list);
      // Don't auto-select first room - let user choose
      setError(null);
      console.log('✅ RC rooms loaded successfully!');
    } catch (e) {
      console.error('❌ RC rooms loading error:', e);
      setError(e?.message || 'Failed to load rooms from Rocket.Chat.');
    }
  };

  const handleAuthSuccess = async (user) => {
    console.log('🎉 Authentication successful:', user);
    setShowAuthModal(false);
    setError(null);
    try {
      await loadRoomsDirectly();
    } catch (err) {
      console.error('Failed to load rooms after auth:', err);
      setError('Failed to load chat rooms');
    }
  };

  const handleAuthClose = () => {
    setShowAuthModal(false);
    setError('Authentication required to access chat');
  };

  // Subscribe to room messages via polling
  useEffect(() => {
    if (!rid) return;
    
    // Initial messages will be loaded by the polling system
    // Remove duplicate initial loading
    
    // Handle messages from incremental sync polling
    const handleNewMessage = (data) => {
      if (data.roomId === rid) {
        const { messages, deleted, type } = data;
        
        if (type === 'initial') {
          console.log('📨 Initial messages:', messages?.length || 0);
          // Set initial messages (already sorted oldest first)
          setMessages(messages || []);
        }
        
        if (type === 'update') {
          console.log('💬 New messages:', messages?.length || 0);
          // Append new messages to existing ones
          setMessages(prev => {
            const newMessages = messages || [];
            
            // Remove any temp messages that match real messages
            const filteredPrev = prev.filter(msg => {
              if (msg._id.startsWith('tmp-')) {
                return !newMessages.some(realMsg => realMsg.msg === msg.msg);
              }
              return true;
            });
            
            // Filter out duplicate messages by ID
            const existingIds = new Set(filteredPrev.map(msg => msg._id));
            const uniqueNewMessages = newMessages.filter(msg => !existingIds.has(msg._id));
            
            // Mark sync update messages as new messages so they appear at bottom
            const markedNewMessages = uniqueNewMessages.map(msg => ({
              ...msg,
              isNewMessage: true
            }));
            
            console.log('📝 Adding unique new messages:', markedNewMessages.length);
            
            // Append new messages at the end (chronological order)
            return [...filteredPrev, ...markedNewMessages];
          });
        }
        
        if (type === 'delete') {
          console.log('🗑️ Deleted messages:', deleted?.length || 0);
          // Remove deleted messages
          setMessages(prev => {
            const deletedIds = deleted?.map(d => d._id) || [];
            return prev.filter(msg => !deletedIds.includes(msg._id));
          });
        }
      }
    };
    
    // Start polling for this room
    const subscriptionId = rocketChatAPI.subscribeToRoom(rid, handleNewMessage);
    
    return () => {
      if (subscriptionId) {
        rocketChatAPI.unsubscribeFromRoom(rid);
      }
    };
  }, [rid]);

  // const onSend = async (e: React.FormEvent) => {
  const onSend = async (e) => {
    e.preventDefault();
    if (!rid || !text.trim()) return;
    const t = text.trim();
    setText('');
    // optimistic UX
    const currentUser = rocketChatAPI.getCurrentUser();
    setMessages((prev) => [
      ...prev,
      { _id: `tmp-${Date.now()}`, msg: t, ts: new Date().toISOString(), u: { username: currentUser?.username || appUser?.email?.split('@')[0] || 'user' } }
    ]);
    try {
      await rocketChatAPI.sendMessage(rid, t);
      console.log('✅ Message sent successfully');
      // Keep optimistic message until polling brings the real one
      // The polling system will handle deduplication
    } catch (e) {
      console.error('Failed to send message:', e);
      setError('Failed to send. Check connection.');
      // Remove optimistic message on error
      setMessages(prev => prev.filter(msg => !msg._id.startsWith('tmp-')));
    }
  };

  return (
    <>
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
          ) : !rid ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <h1 className="text-2xl font-bold text-gray-800 mb-2">
                Welcome back, {appUser?.name || appUser?.email?.split('@')[0]}! 👋
              </h1>
              <p className="text-gray-600">
                Every small step forward brings you closer<br />
                to your big dream.
              </p>
            </div>
          ) : (
            (() => {
              // Separate initial loaded messages from new messages (user-typed + sync updates)
              const initialMessages = messages.filter(m => !m._id.startsWith('tmp-') && !m.isNewMessage);
              const newMessages = messages.filter(m => m._id.startsWith('tmp-') || m.isNewMessage);
              
              // Show initial messages in reverse order (newest first)
              // Then show new messages (user + sync updates) in chronological order at bottom
              const displayMessages = [
                ...initialMessages.slice().reverse(),
                ...newMessages
              ];
              
              return (
                <>
                  {displayMessages.map((m) => (
                    <div key={m._id} className="mb-3">
                      <div className="flex items-center text-sm mb-1">
                        <UserAvatar username={m.u?.username ?? 'user'} />
                        <b>{m.u?.username ?? 'user'}</b>{' '}
                        <span className="text-slate-400 ml-2">{new Date(m.ts).toLocaleTimeString()}</span>
                      </div>
                      <div className="ml-10">
                        {renderMessageContent(m)}
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </>
              );
            })()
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
    
    {/* Authentication Modal */}
    {showAuthModal && (
      <RocketChatAuth
        onAuthSuccess={handleAuthSuccess}
        onClose={handleAuthClose}
      />
    )}
  </>
  );
}

const Chat = () => {
    // Commented out existing state and logic - preserving for future reference
    const [menuOpen, setMenuOpen] = useState(false);
    const dropdownRef = useRef(null);
    const [selectedChatSection, setSelectedChatSection] = useState('rocketchat'); // ai, announcement, course group, group messages, etc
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
    

    //  Commented out existing UI - preserving for future reference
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
                {/* Show Rocket.Chat pane when the section key is 'rocketchat'; otherwise fall back to existing content component */}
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

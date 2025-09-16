
// Commented out existing chat implementation - preserving for future reference
import { useState, useRef, useEffect } from 'react';
import SidebarList from './sidebarList';
import { CHAT_SECTION_MAP } from '../../constants/chatSectionMap';
import AnnouncementManager from 'src/sections/chat/announcement-main-component';
import { useAuth } from '../../contexts/AuthContext';
import rocketChatAPI from '../../services/rocketChatApi';
import RocketChatIframe from '../../components/RocketChatIframe';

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
  // console.log(avatarColor);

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
    const isUploading = message.file.uploading;

    return (
      <div className="mt-2">
        {fileUrl && !isUploading ? (
          // Download link for all files
          <a
            href={fileUrl}
            download={fileName}
            className="text-blue-600 hover:text-blue-800 underline flex items-center gap-2 cursor-pointer"
          >
            📁 {fileName}
          </a>
        ) : (
          <div className="flex items-center gap-2 text-gray-600">
            📁 {fileName}
            {isUploading && <span className="text-xs">(Uploading...)</span>}
          </div>
        )}
        {message.file.size && (
          <div className="text-xs text-slate-500 mt-1">
            {(message.file.size / 1024 / 1024).toFixed(2)} MB
          </div>
        )}
      </div>
    );
  }

  // Handle attachments array
  if (message.attachments && message.attachments.length > 0) {
    return (
      <div>
        {message.msg && <div className="mb-2">{message.msg}</div>}
        {message.attachments.map((attachment, index) => {
          const fileUrl = attachment.image_url || attachment.title_link;
          const fileName = attachment.title || 'File';
          const fileType = attachment.type;

          if (fileUrl) {
            return (
              <div key={index} className="mt-2">
                {/* Download link for all files */}
                <a
                  href={fileUrl}
                  download={fileName}
                  className="text-blue-600 hover:text-blue-800 underline flex items-center gap-2 cursor-pointer"
                >
                  📁 {fileName}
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
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [showMembers, setShowMembers] = useState(false);
  const [members, setMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [roomLoading, setRoomLoading] = useState(false);
  // Lightweight per-room cache for messages
  const messageCacheRef = useRef(new Map()); // roomId -> { ts: number, messages: RcMessage[] }
  const MESSAGE_CACHE_TTL_MS = 3 * 60 * 1000; // 3 minutes

  // Invite members state
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteUsers, setInviteUsers] = useState([]);
  const [loadingInviteUsers, setLoadingInviteUsers] = useState(false);
  const [selectedInviteUsers, setSelectedInviteUsers] = useState([]);
  const [isInviting, setIsInviting] = useState(false);
  const [retryAuth, setRetryAuth] = useState(false);
  const [authAttempted, setAuthAttempted] = useState(false);
  const authAttemptedRef = useRef(false);
  const lastAuthAttemptRef = useRef(0);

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
          // If we have cached rooms, use them to avoid an extra API call
          const cachedRooms = rocketChatAPI.cachedRooms;
          if (!cachedRooms) {
            await loadRoomsDirectly();
          } else {
            console.log('📋 Using cached rooms, skipping API call');
            setRooms(cachedRooms.channels ?? []);
            // Don't auto-select first room - let user choose
          }
        } else if (appUser?.email && !authAttemptedRef.current) {
          // Check if enough time has passed since last attempt (prevent rate limiting)
          const now = Date.now();
          const timeSinceLastAttempt = now - lastAuthAttemptRef.current;

          if (timeSinceLastAttempt < 5000) { // 5 seconds cooldown
            console.log('⏳ Too soon since last auth attempt, skipping...');
            setError('Please wait a few seconds before retrying');
            return;
          }

          // Try to authenticate with Rocket.Chat using LMS user credentials
          console.log('🔐 Not authenticated with Rocket.Chat - attempting auto-login');
          authAttemptedRef.current = true; // Prevent multiple attempts
          lastAuthAttemptRef.current = now;
          setAuthAttempted(true);

          try {
            // Try to login first with default password
            console.log('🔐 Attempting login with default password');
            const loginResult = await rocketChatAPI.login(appUser.email, 'xlearn');

            if (loginResult.success) {
              console.log('✅ Successfully logged into RocketChat');
              await loadRoomsDirectly();
            } else {
              console.log('⚠️ Login failed, attempting to create new account');
              // Login failed, try to create account
              const signupResult = { success: false, error: 'disabled' };

              if (signupResult.success) {
                console.log('✅ Successfully created RocketChat account');
                // Now try to login
                const loginResult2 = await rocketChatAPI.login(appUser.email, 'xlearn');
                if (loginResult2.success) {
                  console.log('✅ Successfully logged into RocketChat');
                  await loadRoomsDirectly();
                } else {
                  console.error('❌ Failed to login after signup:', loginResult2.error);
                  setError('Failed to login to RocketChat after account creation');
                }
              } else {
                console.error('❌ Failed to create RocketChat account:', signupResult.error);
                if (signupResult.error.includes('too many requests')) {
                  setError('Request too frequent, please wait 60 seconds before retrying. The system is processing...');
                  // Set a longer cooldown for rate limit errors
                  lastAuthAttemptRef.current = Date.now() - 55000; // Allow retry after 60 seconds
                } else if (signupResult.error.includes('already exists')) {
                  setError('Account already exists but password does not match. Please contact the administrator to synchronize the password.');
                } else {
                  setError(`Failed to create RocketChat account: ${signupResult.error}`);
                }
              }
            }
          } catch (error) {
            console.error('❌ Authentication error:', error);
            setError('Failed to authenticate with RocketChat. Please try again.');
          }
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

    return () => {
      cancelled = true;
    };
  }, [appUser, retryAuth]); // Remove authAttempted from dependencies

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
      console.log('🎯 Setting room from sidebar selection:', {
        roomId: selectedRoomId,
        roomName: selectedRoomName,
        selectedChatSectionParams: selectedChatSectionParams
      });
      // Soft refresh current pane when switching rooms
      setRoomLoading(true);
      setMessages([]);
      setMembers([]);
      // Prefill from cache if fresh, then actual loader will override
      const cached = messageCacheRef.current.get(selectedRoomId);
      if (cached && (Date.now() - cached.ts) < MESSAGE_CACHE_TTL_MS) {
        setMessages(cached.messages || []);
      }
      setRid(selectedRoomId);
    }
  }, [selectedRoomId, selectedRoomName]);

  const loadRoomsDirectly = async () => {
    try {
      console.log('🔄 Fetching rooms directly from Rocket.Chat...');
      const response = await rocketChatAPI.getRooms();
      console.log('📋 Direct RC rooms response:', response);

      const list = response.channels ?? [];
      // Hide general room for UI
      const filtered = (list || []).filter(r => {
        const name = (r?.name || '').toLowerCase();
        return r?._id !== 'GENERAL' && name !== 'general' && r?.default !== true;
      });
      console.log('🏠 All rooms from RC (filtered):', filtered);

      setRooms(filtered);
      // Don't auto-select first room - let user choose
      setError(null);
      console.log('✅ RC rooms loaded successfully!');
    } catch (e) {
      console.error('❌ RC rooms loading error:', e);
      setError(e?.message || 'Failed to load rooms from Rocket.Chat.');
    }
  };


  // Subscribe to room messages via polling
  useEffect(() => {
    if (!rid) {
      setMembers([]);
      return;
    }

    // Always load members when room is selected (needed for invite functionality)
    loadMembers(rid);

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
          setRoomLoading(false);
          // Update cache
          messageCacheRef.current.set(rid, { ts: Date.now(), messages: messages || [] });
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
            const updated = [...filteredPrev, ...markedNewMessages];
            // Cache updated list
            messageCacheRef.current.set(rid, { ts: Date.now(), messages: updated });
            return updated;
          });
        }

        if (type === 'delete') {
          console.log('🗑️ Deleted messages:', deleted?.length || 0);
          // Remove deleted messages
          setMessages(prev => {
            const deletedIds = deleted?.map(d => d._id) || [];
            const updated = prev.filter(msg => !deletedIds.includes(msg._id));
            messageCacheRef.current.set(rid, { ts: Date.now(), messages: updated });
            return updated;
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

  // Pause/resume polling when page visibility changes to save resources
  useEffect(() => {
    const onVisibility = () => {
      if (!rid) return;
      if (document.hidden) {
        rocketChatAPI.unsubscribeFromRoom(rid);
      } else {
        // Resubscribe; messages cache will render immediately, polling brings new ones
        const handleNewMessage = (data) => {
          if (data.roomId !== rid) return;
          const { messages, deleted, type } = data;
          if (type === 'initial') {
            setMessages(messages || []);
            setRoomLoading(false);
            messageCacheRef.current.set(rid, { ts: Date.now(), messages: messages || [] });
          }
          if (type === 'update') {
            setMessages(prev => {
              const newMessages = messages || [];
              const filteredPrev = prev.filter(msg => !(msg._id.startsWith('tmp-') && newMessages.some(realMsg => realMsg.msg === msg.msg)));
              const existingIds = new Set(filteredPrev.map(msg => msg._id));
              const uniqueNewMessages = newMessages.filter(msg => !existingIds.has(msg._id));
              const markedNewMessages = uniqueNewMessages.map(msg => ({ ...msg, isNewMessage: true }));
              const updated = [...filteredPrev, ...markedNewMessages];
              messageCacheRef.current.set(rid, { ts: Date.now(), messages: updated });
              return updated;
            });
          }
          if (type === 'delete') {
            setMessages(prev => {
              const deletedIds = deleted?.map(d => d._id) || [];
              const updated = prev.filter(msg => !deletedIds.includes(msg._id));
              messageCacheRef.current.set(rid, { ts: Date.now(), messages: updated });
              return updated;
            });
          }
        };
        rocketChatAPI.subscribeToRoom(rid, handleNewMessage);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [rid]);

  // Handle file selection
  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setSelectedFile(file);
    // No preview needed - just store the file
    setFilePreview(null);
  };

  // Remove selected file
  const removeFile = () => {
    setSelectedFile(null);
    setFilePreview(null);
    setUploadProgress(0);
  };

  // Load channel members
  const loadMembers = async (roomId) => {
    if (!roomId || !rocketChatAPI.isAuthenticated()) return;

    setLoadingMembers(true);
    try {
      // Prefer passing full room object so API can choose correct endpoint by type/name
      const roomObj = rooms.find((r) => r._id === roomId) || { _id: roomId, name: selectedRoomName };
      let result = await rocketChatAPI.getRoomMembersSmart(roomObj, { count: 500 });
      if (result.success && (result.members?.length || 0) > 0) {
        setMembers(result.members || []);
        console.log('✅ Members loaded:', result.members?.length || 0);
      } else {
        // Fallback: use room info usernames/uids and resolve minimal profiles
        console.warn('⚠️ Members API empty; falling back to room info usernames');
        const info = await rocketChatAPI.getRoomInfo(roomObj);
        const names = info.usernames || [];
        if (names.length > 0) {
          // Directly display names from room info to avoid lookup errors on display names
          const mapped = names.map((n, i) => ({ _id: `name-${i}`, name: n, username: n }));
          setMembers(mapped);
          console.log('✅ Members loaded via fallback (names only):', mapped.length);
        } else {
          console.error('❌ No usernames in room info');
          setMembers([]);
        }
      }
    } catch (error) {
      console.error('❌ Error loading members:', error);
      setMembers([]);
    } finally {
      setLoadingMembers(false);
    }
  };

  // Toggle members panel
  const toggleMembers = () => {
    setShowMembers(!showMembers);
    if (!showMembers && rid) {
      console.log('👥 Opening members panel, loading members for room:', rid);
      loadMembers(rid);
      // Delayed retry to catch late auth/room type resolution
      setTimeout(() => {
        if (rocketChatAPI.isAuthenticated()) {
          console.log('👥 Members delayed retry for room:', rid);
          loadMembers(rid);
        }
      }, 800);
    }
  };

  // Load users for invite functionality
  const loadInviteUsers = async () => {
    setLoadingInviteUsers(true);
    try {
      const response = await rocketChatAPI.getAllUsers();
      if (response.success) {
        // Filter out users who are already members
        const existingMemberIds = members.map(member => member._id);
        const availableUsers = response.users.filter(user =>
          !existingMemberIds.includes(user._id)
        );
        setInviteUsers(availableUsers);
      } else {
        console.error('Failed to load users for invite');
        alert('Failed to load users. Please try again.');
      }
    } catch (error) {
      console.error('Error loading users for invite:', error);
      alert('Error loading users. Please try again.');
    } finally {
      setLoadingInviteUsers(false);
    }
  };

  // Handle invite modal open
  const handleInviteModalOpen = () => {
    setShowInviteModal(true);
    setSelectedInviteUsers([]);
    loadInviteUsers();
  };

  // Handle invite user selection
  const handleInviteUserSelect = (user) => {
    setSelectedInviteUsers(prev => {
      const isAlreadySelected = prev.some(selected => selected._id === user._id);
      if (isAlreadySelected) {
        return prev.filter(selected => selected._id !== user._id);
      } else {
        return [...prev, user];
      }
    });
  };

  // Remove selected invite user
  const removeInviteUser = (userId) => {
    setSelectedInviteUsers(prev => prev.filter(user => user._id !== userId));
  };

  // Handle invite members
  const handleInviteMembers = async () => {
    if (selectedInviteUsers.length === 0) {
      alert('Please select at least one user to invite');
      return;
    }

    if (!rid) {
      alert('No channel selected');
      return;
    }

    setIsInviting(true);
    try {
      const userIds = selectedInviteUsers.map(user => user._id);
      const result = await rocketChatAPI.inviteToChannel(rid, userIds);

      if (result.success) {
        const { successful, failed, total } = result.summary;
        if (failed === 0) {
          alert(`Successfully invited ${successful} user(s) to the channel!`);
        } else {
          alert(`Invited ${successful} out of ${total} users. ${failed} invitations failed.`);
        }
        setShowInviteModal(false);
        setSelectedInviteUsers([]);
        // Refresh members list
        loadMembers(rid);
      } else {
        alert('Failed to invite users. Please try again.');
      }
    } catch (error) {
      console.error('Error inviting users:', error);
      alert('Error inviting users. Please try again.');
    } finally {
      setIsInviting(false);
    }
  };



  // Send file
  const sendFile = async () => {
    if (!rid || !selectedFile) return;

    setIsUploading(true);
    const currentUser = rocketChatAPI.getCurrentUser();

    // Add optimistic file message
    const optimisticMsg = {
      _id: `tmp-file-${Date.now()}`,
      msg: `📎 ${selectedFile.name}`,
      ts: new Date().toISOString(),
      u: {
        username: currentUser?.username || appUser?.email?.split('@')[0] || 'user',
        name: currentUser?.name || authUser?.name || appUser?.name
      },
      file: {
        name: selectedFile.name,
        type: selectedFile.type,
        size: selectedFile.size,
        uploading: true
      }
    };

    setMessages((prev) => [...prev, optimisticMsg]);

    try {
      await rocketChatAPI.sendFile(rid, selectedFile, text.trim());
      console.log('✅ File sent successfully');
      removeFile();
      setText('');
      // The polling system will bring the real message
    } catch (error) {
      console.error('Failed to send file:', error);
      setError('Failed to send file. Check connection.');
      // Remove optimistic message on error
      setMessages(prev => prev.filter(msg => msg._id !== optimisticMsg._id));
    } finally {
      setIsUploading(false);
    }
  };

  // const onSend = async (e: React.FormEvent) => {
  const onSend = async (e) => {
    e.preventDefault();
    if (!rid) return;

    // If there's a file, send file instead
    if (selectedFile) {
      await sendFile();
      return;
    }

    // Send text message
    if (!text.trim()) return;
    const t = text.trim();
    setText('');
    // optimistic UX
    const currentUser = rocketChatAPI.getCurrentUser();

    setMessages((prev) => [
      ...prev,
      {
        _id: `tmp-${Date.now()}`,
        msg: t,
        ts: new Date().toISOString(),
        u: {
          username: currentUser?.username || appUser?.email?.split('@')[0] || 'user',
          name: currentUser?.name || authUser?.name || appUser?.name
        }
      }
    ]);

    try {
      await rocketChatAPI.sendMessage(rid, t);
      console.log('✅ Message sent successfully');
      // Keep optimistic message until polling brings the real one
      // The polling system will handle deduplication
    } catch (e) {
      console.error('Failed to send message:', e);
      // setError('Failed to send. Check connection.');
      // Remove optimistic message on error
      // setMessages(prev => prev.filter(msg => !msg._id.startsWith('tmp-')));
    }
  };

  return (
    <>
      <div className="relative w-full h-full">
        {/* Chat area */}
        <div className="flex flex-col w-full h-full">
          <div className="border-b border-slate-200 px-4 py-3">
            <div className="flex justify-between items-center">
              <div className="font-semibold">
                {selectedRoomName || 'Select a room from sidebar'}
              </div>
              {rid && rocketChatAPI.isAuthenticated() && (
                <div className="flex items-center gap-2">
                  {/* <button
                    onClick={handleInviteModalOpen}
                    className="px-3 py-1 text-sm border border-blue-300 rounded hover:bg-blue-50 transition-colors flex items-center gap-2 text-blue-600"
                  >
                    <span>➕</span>
                    Invite Students
                  </button> */}
                  <button
                    onClick={toggleMembers}
                    className="px-3 py-1 text-sm border border-slate-300 rounded hover:bg-slate-50 transition-colors flex items-center gap-2"
                  >
                    <span>👥</span>
                    {showMembers ? 'Hide Members' : 'Show Members'}
                    {members.length > 0 && <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">{members.length}</span>}
                  </button>
                </div>
              )}
            </div>
            {error && (
              <div className="text-sm text-red-600 mt-1">
                {error}
                <button
                  onClick={() => {
                    setError(null);
                    authAttemptedRef.current = false; // Reset ref flag
                    lastAuthAttemptRef.current = 0; // Reset timestamp
                    setAuthAttempted(false);
                    setRetryAuth(prev => !prev);
                  }}
                  className="ml-2 px-2 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600"
                >
                  Retry
                </button>
              </div>
            )}
          </div>

        <div className="flex-1 overflow-auto p-4 relative">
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
          ) : roomLoading ? (
            <div className="flex items-center justify-center h-full text-slate-500">Loading room…</div>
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

              if (displayMessages.length === 0) {
                return (
                  <div className="flex items-center justify-center h-full text-slate-500">
                    It&apos;s quiet in here. Start the conversation!
                  </div>
                );
              }

              return (
                <>
                  {displayMessages.map((m) => (
                    <div key={m._id} className="mb-3">
                      <div className="flex items-center text-sm mb-1">
                        <UserAvatar username={m.u?.name || m.u?.username || 'user'} />
                        <b>{m.u?.name || m.u?.username || 'user'}</b>{' '}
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

        {/* Members Panel - Fixed Position Over Chat */}
        {showMembers && (
          <div className="absolute top-16 right-4 bottom-18 w-80 bg-white bg-opacity-20 backdrop-blur-md border border-slate-300 border-opacity-30 shadow-lg rounded-lg flex flex-col z-50">
            <div className="border-b border-slate-300 border-opacity-30 px-4 py-3 bg-white bg-opacity-10 backdrop-blur-sm rounded-t-lg">
              <h3 className="font-semibold text-slate-700 flex items-center gap-2">
                <span>👥</span>
                Members
                {members.length > 0 && (
                  <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                    {members.length}
                  </span>
                )}
              </h3>
            </div>

            <div className="flex-1 overflow-auto p-4">
              {loadingMembers ? (
                <div className="text-center py-4 text-slate-500">
                  Loading members...
                </div>
              ) : members.length === 0 ? (
                <div className="text-center py-4 text-slate-500">
                  No members found
                </div>
              ) : (
                <div className="space-y-2">
                  {members.map((member) => (
                    <div
                      key={member._id || member.username}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-white hover:bg-opacity-20 transition-colors"
                    >
                      <div className="w-8 h-8 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                        {(member.name || member.username || 'U').charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-slate-700 truncate">
                          {member.name || member.username || 'Unknown User'}
                        </div>
                        {member.username && member.name && (
                          <div className="text-xs text-slate-500 truncate">
                            @{member.username}
                          </div>
                        )}
                        <div className="flex items-center gap-2 mt-1">
                          <div className={`w-2 h-2 rounded-full ${
                            member.status === 'online' ? 'bg-green-400' :
                            member.status === 'away' ? 'bg-yellow-400' :
                            member.status === 'busy' ? 'bg-red-400' :
                            'bg-slate-300'
                          }`}></div>
                          <span className="text-xs text-slate-500 capitalize">
                            {member.status || 'offline'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Selected File Info */}
        {selectedFile && (
          <div className="border-t border-slate-200 p-3 bg-slate-50">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-slate-200 rounded flex items-center justify-center">
                <span className="text-xl">📎</span>
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm">{selectedFile.name}</p>
                <p className="text-xs text-slate-500">
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
                {isUploading && (
                  <div className="w-full bg-slate-200 rounded-full h-2 mt-1">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={removeFile}
                disabled={isUploading}
                className="text-red-500 hover:text-red-700 disabled:opacity-50"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        <form onSubmit={onSend} className="border-t border-slate-200 p-3">
          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <input
                className="w-full border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder={selectedFile ? "Add a caption (optional)..." : "Message…"}
                value={text}
                onChange={(e) => setText(e.target.value)}
                disabled={isUploading}
              />
            </div>
            <div className="flex gap-2">
              <label className="cursor-pointer">
                <input
                  type="file"
                  className="hidden"
                  onChange={handleFileSelect}
                  disabled={isUploading}
                  accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt,.zip,.rar"
                />
                <div className="px-3 py-2 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition-colors">
                  📎
                </div>
              </label>
              <button
                type="submit"
                disabled={isUploading || (!text.trim() && !selectedFile)}
                className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isUploading ? 'Uploading...' : selectedFile ? 'Send File' : 'Send'}
              </button>
            </div>
          </div>
        </form>
        </div>
        </div>



    {/* Invite Members Modal */}
    {showInviteModal && (
      <div className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
          <h2 className="text-xl font-semibold mb-4">Invite Students to Channel</h2>

          <div className="space-y-4">
            {/* Selected Users Display */}
            {selectedInviteUsers.length > 0 && (
              <div className="mb-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Selected Users ({selectedInviteUsers.length})
                </label>
                <div className="flex flex-wrap gap-2 max-h-32 overflow-auto">
                  {selectedInviteUsers.map((user) => (
                    <div
                      key={user._id}
                      className="flex items-center gap-1 bg-blue-100 text-blue-800 px-2 py-1 rounded-md text-sm"
                    >
                      <span>{user.name || user.username}</span>
                      <button
                        type="button"
                        onClick={() => removeInviteUser(user._id)}
                        className="text-blue-600 hover:text-blue-800 ml-1"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Users Dropdown */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Select Users to Invite
              </label>
              <select
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                onChange={(e) => {
                  const selectedUserId = e.target.value;
                  if (selectedUserId) {
                    const user = inviteUsers.find(u => u._id === selectedUserId);
                    if (user) {
                      handleInviteUserSelect(user);
                      e.target.value = ''; // Reset selection
                    }
                  }
                }}
                disabled={loadingInviteUsers}
              >
                <option value="">
                  {loadingInviteUsers ? 'Loading users...' : 'Select a user to invite'}
                </option>
                {inviteUsers
                  .filter(user => !selectedInviteUsers.some(selected => selected._id === user._id))
                  .map((user) => (
                    <option key={user._id} value={user._id}>
                      {user.name || user.username} ({user.username})
                    </option>
                  ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">
                Select users from the dropdown to invite them to this channel
              </p>
            </div>
          </div>

          {/* Modal Actions */}
          <div className="flex justify-end gap-2 mt-6">
            <button
              onClick={() => {
                setShowInviteModal(false);
                setSelectedInviteUsers([]);
              }}
              disabled={isInviting}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleInviteMembers}
              disabled={isInviting || selectedInviteUsers.length === 0}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isInviting ? 'Inviting...' : `Invite ${selectedInviteUsers.length} User(s)`}
            </button>
          </div>
        </div>
      </div>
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
    const [useIframeRocketChat, setUseIframeRocketChat] = useState(true); // Default to iframe version

    // Channel creation modal state
    const [showCreateChannelModal, setShowCreateChannelModal] = useState(false);
    const [channelForm, setChannelForm] = useState({
      name: '',
      description: '',
      readOnly: false,
      broadcast: false,
      encrypted: false,
      members: ''
    });
    const [isCreatingChannel, setIsCreatingChannel] = useState(false);

    // Users list and selection state for channel creation
    const [allUsers, setAllUsers] = useState([]);
    const [loadingUsers, setLoadingUsers] = useState(false);
    const [selectedMembers, setSelectedMembers] = useState([]);

    // Handle create channel modal open
    const handleCreateChannelModalOpen = () => {
      setShowCreateChannelModal(true);
      loadAllUsers(); // Load users when modal opens
    };

    const Section = CHAT_SECTION_MAP[selectedChatSection];
    const ContentComponent = Section.content;

    // Handle channel form input changes
    const handleChannelFormChange = (field, value) => {
      setChannelForm(prev => ({
        ...prev,
        [field]: value
      }));
    };

    // Load all users for member selection
    const loadAllUsers = async () => {
      setLoadingUsers(true);
      try {
        const response = await rocketChatAPI.getAllUsers();
        if (response.success) {
          setAllUsers(response.users || []);
        } else {
          console.error('Failed to load users');
          alert('Failed to load users. Please try again.');
        }
      } catch (error) {
        console.error('Error loading users:', error);
        alert('Error loading users. Please try again.');
      } finally {
        setLoadingUsers(false);
      }
    };

    // Reset channel form
    const resetChannelForm = () => {
      setChannelForm({
        name: '',
        description: '',
        readOnly: false,
        broadcast: false,
        encrypted: false,
        members: ''
      });
      setSelectedMembers([]);
    };

    // Handle member selection
    const handleMemberSelect = (user) => {
      setSelectedMembers(prev => {
        const isAlreadySelected = prev.some(member => member._id === user._id);
        if (isAlreadySelected) {
          return prev.filter(member => member._id !== user._id);
        } else {
          return [...prev, user];
        }
      });
    };

    // Remove selected member
    const removeMember = (userId) => {
      setSelectedMembers(prev => prev.filter(member => member._id !== userId));
    };

    // Create new channel
    const handleCreateChannel = async () => {
      if (!channelForm.name.trim()) {
        alert('Channel name is required');
        return;
      }

      setIsCreatingChannel(true);
      try {
        // Use selected members usernames
        const membersList = selectedMembers.map(member => member.username);

        const result = await rocketChatAPI.createChannel(
          channelForm.name,
          channelForm.description,
          channelForm.readOnly,
          membersList
        );

        if (result.success) {
          console.log('✅ Channel created successfully:', result.channel);
          alert(`Channel "${channelForm.name}" created successfully!`);
          setShowCreateChannelModal(false);
          resetChannelForm();

          // Refresh the page to show new channel
          window.location.reload();
        } else {
          alert('Failed to create channel. Please try again.');
        }
      } catch (error) {
        console.error('❌ Failed to create channel:', error);
        alert('Failed to create channel: ' + error.message);
      } finally {
        setIsCreatingChannel(false);
      }
    };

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
        <>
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
                <SidebarList
                  chatType={selectedChatType}
                  setSelectedChatSection={setSelectedChatSection}
                  setSelectedChatSectionParams={setSelectedChatSectionParams}
                  onCreateChannel={handleCreateChannelModalOpen}
                />
            </div>

            <div className="flex-1 flex flex-col border-r border-b border-t border-[rgba(203,213,224,1)] rounded-r-xl overflow-y-auto">
                {/* Show Rocket.Chat pane when the section key is 'rocketchat'; otherwise fall back to existing content component */}
                {selectedChatSection === 'rocketchat' ? (
                  <div className="w-full h-full flex flex-col">
                    {/* RocketChat version selector */}
                    <div className="border-b border-gray-200 p-3 bg-gray-50">
                      <div className="flex items-center justify-between">
                        <h3 className="font-medium text-gray-800">RocketChat</h3>
                        <div className="flex items-center gap-4">
                          <label className="flex items-center gap-2 text-sm">
                            <input
                              type="radio"
                              name="rocketChatVersion"
                              checked={useIframeRocketChat}
                              onChange={() => setUseIframeRocketChat(true)}
                              className="text-blue-600"
                            />
                            Full Version (iframe)
                          </label>
                          <label className="flex items-center gap-2 text-sm">
                            <input
                              type="radio"
                              name="rocketChatVersion"
                              checked={!useIframeRocketChat}
                              onChange={() => setUseIframeRocketChat(false)}
                              className="text-blue-600"
                            />
                            Simplified Version (original)
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* Content area */}
                    <div className="flex-1">
                      {useIframeRocketChat ? (
                        <RocketChatIframe />
                      ) : (
                        <RocketChatPane selectedChatSectionParams={selectedChatSectionParams} />
                      )}
                    </div>
                  </div>
                ) : (
                  ContentComponent && <ContentComponent selectedChatSectionParams={selectedChatSectionParams} />
                )}
            </div>
            <AnnouncementManager
                selectedChatSection={selectedChatSection}
                setSelectedChatSection={setSelectedChatSection}
            />
        </div>

        {/* Create Channel Modal */}
        {showCreateChannelModal && (
          <div className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <h2 className="text-xl font-semibold mb-4">Create New Class</h2>

              <div className="space-y-4">
                {/* Channel Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Class Name *
                  </label>
                  <input
                    type="text"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., general, random, team-alpha"
                    value={channelForm.name}
                    onChange={(e) => handleChannelFormChange('name', e.target.value)}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Only lowercase letters, numbers, hyphens, and underscores allowed
                  </p>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="What is this channel about?"
                    rows="2"
                    value={channelForm.description}
                    onChange={(e) => handleChannelFormChange('description', e.target.value)}
                  />
                </div>

                {/* Members */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Initial Members
                  </label>

                  {/* Selected Members Display */}
                  {selectedMembers.length > 0 && (
                    <div className="mb-2 flex flex-wrap gap-2">
                      {selectedMembers.map((member) => (
                        <div
                          key={member._id}
                          className="flex items-center gap-1 bg-blue-100 text-blue-800 px-2 py-1 rounded-md text-sm"
                        >
                          <span>{member.name || member.username}</span>
                          <button
                            type="button"
                            onClick={() => removeMember(member._id)}
                            className="text-blue-600 hover:text-blue-800 ml-1"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Users Dropdown */}
                  <div className="relative">
                    <select
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      onChange={(e) => {
                        const selectedUserId = e.target.value;
                        if (selectedUserId) {
                          const user = allUsers.find(u => u._id === selectedUserId);
                          if (user) {
                            handleMemberSelect(user);
                            e.target.value = ''; // Reset selection
                          }
                        }
                      }}
                      disabled={loadingUsers}
                    >
                      <option value="">
                        {loadingUsers ? 'Loading users...' : 'Select a user to add'}
                      </option>
                      {allUsers
                        .filter(user => !selectedMembers.some(selected => selected._id === user._id))
                        .map((user) => (
                          <option key={user._id} value={user._id}>
                            {user.name || user.username} ({user.username})
                          </option>
                        ))}
                    </select>
                  </div>

                  <p className="text-xs text-gray-500 mt-1">
                    Select users from the dropdown to add them as initial members (optional)
                  </p>
                </div>

                {/* Channel Options */}
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      className="mr-2"
                      checked={channelForm.readOnly}
                      onChange={(e) => handleChannelFormChange('readOnly', e.target.checked)}
                    />
                    <span className="text-sm">Read-only channel</span>
                  </label>
                  <p className="text-xs text-gray-500 ml-6">
                    Only authorized users can post messages
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => {
                    setShowCreateChannelModal(false);
                    resetChannelForm();
                  }}
                  disabled={isCreatingChannel}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateChannel}
                  disabled={isCreatingChannel || !channelForm.name.trim()}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isCreatingChannel ? 'Creating...' : 'Create Channel'}
                </button>
              </div>
            </div>
          </div>
        )}
        </>
    );
}


export default Chat;

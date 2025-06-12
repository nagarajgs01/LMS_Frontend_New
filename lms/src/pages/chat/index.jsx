import { useState, useRef, useEffect } from 'react';
import SidebarList from './sidebarList';
import { CHAT_SECTION_MAP } from '../../constants/chatSectionMap';
import FileUploadBox from '../../sections/dashboard/new-content/create-content/file-upload';
import axios from "axios";

//get user timezone
const getBrowserTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Los_Angeles';


const Chat = () => {
    const [menuOpen, setMenuOpen] = useState(false);
    const dropdownRef = useRef(null);
    const [selectedChatSection, setSelectedChatSection] = useState('ai'); // ai, announcement, course group, group messages, etc
    const [selectedChatSectionParams, setSelectedChatSectionParams] = useState({});
    const [selectedChatType, setSelectedChatType] = useState('Message'); // Message, Members
    const Section = CHAT_SECTION_MAP[selectedChatSection];
    const ContentComponent = Section.content;

    const [showAnnouncement, setShowAnnouncement] = useState(false); //modal state for announcement
    const [showCreateAnnouncement, setShowCreateAnnouncement] = useState(false);
    const [isHavingContent, setIsHavingContent] = useState(false);
    const API_DOMAIN = import.meta.env.VITE_API_DOMAIN_NAME;
    const [loading, setLoading] = useState(false);
    const [announcements, setAnnouncements] = useState([]);
    const [userLevel, setUserLevel] = useState('USER');
    const [authToken, setAuthToken] = useState(null);


    const refreshAnnouncements = async (token) => {
        const tz = getBrowserTimeZone();
        const res = await axios.get(
            'https://dash.coursistant.com:8086/api/announcement/selectAll',
            { headers: { token, 'X-Timezone': tz } }
        );
        setAnnouncements(res.data?.data ?? []);
    };

    {/* Open the modal whenever user clicks on announcement */ }
    /* fetch once on mount */
    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                //get placeholder user info
                const response_user = await axios.post("https://dash.coursistant.com:8086/api/login", {
                    email: '123',
                    password: '123',
                    role: 'USER'
                });
                const timeZone = getBrowserTimeZone();
                const token = response_user.data?.data?.accessToken;
                const level = response_user.data?.data?.level ?? 'USER';
                setUserLevel(level);
                setAuthToken(token);
                await refreshAnnouncements(token);
            } catch (e) {
                console.error('announcement fetch failed →', e);
            } finally {
                setLoading(false);
            }
        })();
    }, []);
    //if (selectedChatSection === 'announcement') {
    //setShowAnnouncement(true);
    //}
    //}, [selectedChatSection]);
    useEffect(() => {
        setShowAnnouncement(selectedChatSection === 'announcement');
    }, [selectedChatSection]);

    {/* Close helper */ }
    const closeAnnouncement = () => {
        setShowAnnouncement(false);
        setShowCreateAnnouncement(false);
        setSelectedChatSection('ai'); // send user back to AI chat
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
    return (
        <div className="flex h-full text-gray-700">
            {/* Sidebar */}
            <div className="w-72 border border border-[rgba(203,213,224,1)] rounded-l-xl space-y-6">
                {/* Message Dropdown */}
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
                {/* Sidebar List */}
                <SidebarList setSelectedChatSection={setSelectedChatSection} setSelectedChatSectionParams={setSelectedChatSectionParams} />
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col border-r border-b border-t border-[rgba(203,213,224,1)] rounded-r-xl">
                {ContentComponent && <ContentComponent selectedChatSectionParams={selectedChatSectionParams} />}
            </div>
            {/* Announcement */}
            {showAnnouncement && (
                <AnnouncementModal
                    loading={loading}
                    announcements={announcements}
                    onClose={closeAnnouncement}
                    canCreate={userLevel === 'TEACHER'}
                    onCreate={() => {
                        setShowAnnouncement(false);
                        setShowCreateAnnouncement(true);
                    }}
                />)}

            {showCreateAnnouncement && (
                <CreateAnnouncementModal
                    onClose={closeAnnouncement}
                    setIsHavingContent={setIsHavingContent}
                    token={authToken}
                    refresh={refreshAnnouncements}
                />
            )}



        </div>
    );
}

/* Modal component */
function AnnouncementModal({ loading, announcements, canCreate, onClose, onCreate }) {
    /* lock body scroll while open */
    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = ''; };
    }, []);

    return (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/20">
            <div className="w-[36rem] min-h-[38rem] max-h-[38rem] bg-white rounded-xl shadow-2xl p-6 flex flex-col">
                {/* header */}
                <div className="flex items-center justify-between py-2 border-b">
                    <h2 className="text-lg font-semibold">Announcement</h2>
                    <div className="flex gap-3 items-center">
                        {canCreate && (
                            <button onClick={onCreate}
                                className="bg-indigo-500 text-white px-4 py-1.5 text-sm rounded-lg hover:bg-indigo-600">
                                Create
                            </button>
                        )}
                        <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full">
                            <img src="/icons/chat/announcement/close-circle.png" className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* scrollable body */}
                <div className="pt-5 space-y-5 overflow-y-auto flex-1 min-h-0">
                    {loading && <p className="text-center text-sm text-gray-400">Loading…</p>}

                    {!loading && announcements.length > 0 &&
                        announcements.map((ann) => <AnnouncementCard key={ann.id} ann={ann} />)}

                    {!loading && announcements.length === 0 && <PlaceholderCard />}
                </div>
            </div>
        </div>
    );
}
/* ───── single card (maps backend fields) ───── */
function AnnouncementCard({ ann }) {
    /* format dates */
    const created = new Date(ann.createdAt);
    const createdTs = created.toLocaleString(undefined, {
        month: 'short', day: 'numeric', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
    });

    /*  Hard‑coded placeholders  */
    const peopleCount = 112;// until the API gives a real number
    const deadlineLabel = 'Thu May 15th · 1:00 AM';
    const attachment = {
        name: 'ReactJS-for-beginner.pdf',
        size: '4.5 MB',
    };

    return (
        <div className="border border-gray-200 rounded-xl p-4 space-y-4 text-[15px]">
            {/* Date / People Row */}
            <div className="flex items-center gap-2 text-xs text-gray-500">
                <img src="/icons/chat/announcement/calendar_green.png" className="w-4 h-4" />
                <span>{createdTs}</span>

                <div className="ml-auto flex items-center gap-2">
                    <img
                        src="/icons/chat/announcement/_Avatar item.png"
                        className="w-6 h-6 rounded-full border"
                        alt="avatar"
                    />
                    <button className="flex items-center gap-1 px-2 py-0.5 rounded-md text-xs
                               text-gray-600 bg-gray-100 hover:bg-gray-200">
                        <img src="/icons/chat/announcement/profile-2user.png" className="w-4 h-4" />
                        {peopleCount}
                    </button>
                </div>
            </div>

            {/* Title & Description */}
            <div>
                <h3 className="font-semibold mb-1">{ann.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{ann.content}</p>
            </div>

            {/* Deadline Row */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm">
                    <img src="/icons/chat/announcement/calendar_purple.png" className="w-4 h-4" />
                    {deadlineLabel}
                </div>
                <button className="flex items-center gap-1 border bg-gray-100 rounded-lg px-3 py-1
                             text-sm text-gray-700 hover:bg-gray-200">
                    <img src="/icons/chat/announcement/notification.png" className="w-4 h-4" />
                    Interested
                </button>
            </div>

            <hr className="border-t border-gray-200" />

            {/* Attachment Row */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <img src="/icons/chat/announcement/Group 1231.png" className="w-5 h-6" />
                    <div>
                        <p className="text-sm">{attachment.name}</p>
                        <p className="text-xs text-gray-400">{attachment.size}</p>
                    </div>
                </div>
                <button className="flex items-center gap-1 border bg-gray-100 rounded-lg px-3 py-1
                             text-sm text-gray-700 hover:bg-gray-200">
                    <img src="/icons/chat/announcement/directbox-receive.png" className="w-4 h-4" />
                    Download
                </button>
            </div>
        </div>
    );
}

/* placeholder */
const PlaceholderCard = () => (
    <div className="border border-dashed border-gray-300 rounded-xl p-8
                    text-center text-sm text-gray-400">
        No announcements yet.
    </div>
);

function CreateAnnouncementModal({ onClose, setIsHavingContent, token, refresh }) {
    const textareaRef = useRef(null);
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [saving, setSaving] = useState(false);
    const handleSelectAll = () => {
        textareaRef.current?.select();
    };

    const publish = async () => {
        try {
            setSaving(true);

            let authToken = token;
            if (!authToken) {
                const login = await axios.post(
                    'https://dash.coursistant.com:8086/api/login',
                    { email: '123', password: '123', role: 'USER' }
                );
                authToken = login.data?.data?.accessToken;
            }

            const nowIso = new Date().toISOString();
            await axios.post(
                'https://dash.coursistant.com:8086/api/announcement/add',
                {
                    title,
                    content,
                    courseId: 0, //place holder
                    createdAt: nowIso,
                    updatedAt: nowIso,
                    userId: 0, //backend will overwrite this
                    name: 'NA',
                    id: 0
                },
                { headers: { token: authToken } }
            );

            refresh?.(authToken); // pull the updated list
            onClose();
        } catch (e) {
            console.error('publish failed', e);
        } finally {
            setSaving(false);
        }
    };


    return (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/20">
            <div className="w-[36rem] min-h-[32rem] bg-white rounded-xl shadow-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold">Announcement</h2>
                    <button
                        aria-label="Close"
                        onClick={onClose}
                        className="p-1 hover:bg-gray-100 rounded-full"
                    >
                        <img src="/icons/chat/announcement/close-circle.png" className="w-4 h-4" alt="Close" />
                    </button>
                </div>

                <div className="flex justify-center mb-6">
                    <input
                        type="text"
                        placeholder="Enter a one line summary, 100 characters or less"
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                        className="text-4xl text-center w-full border-none placeholder-gray-400 outline-none"
                        style={{ fontSize: '1.2rem' }}
                    />
                </div>

                <div className="text-sm text-gray-500 space-y-3 mb-4">
                    <div className="flex items-center gap-3">
                        <img src="/icons/chat/announcement/calendar_gray.png" className="w-4 h-4" />
                        <span className="w-32">Release time</span>
                        <span className="w-24 text-right">Empty</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <img src="/icons/chat/announcement/clock.png" className="w-4 h-4" />
                        <span className="w-32">Deadline time</span>
                        <span className="w-24 text-right">Empty</span>
                    </div>
                </div>

                <hr className="my-4 border-gray-200" />

                <div className="relative mb-8">
                    <textarea
                        value={content}
                        onChange={e => setContent(e.target.value)}
                        ref={textareaRef}
                        className="w-full resize-none border-none outline-none placeholder-gray-400 text-sm pl-8 pt-1"
                        placeholder="Type description here ..."
                        rows={4}
                    />
                    <img
                        src="/icons/chat/announcement/Frame 1010109876.png"
                        className="absolute top-2 left-2 w-4 h-4 cursor-pointer"
                        alt="description icon"
                        onClick={handleSelectAll}
                    />
                </div>

                <div className="mt-8">
                    <p className="text-sm font-medium mb-1">Upload files</p>
                    <p className="text-xs text-gray-400 mb-2">Max file size is 20MB. Supported file types are .pdf/.doc/.jpg/.png/.ppt</p>
                    <FileUploadBox setIsHavingContent={setIsHavingContent} />
                </div>

                <div className="flex justify-end gap-4 mt-6">
                    <button onClick={onClose} className="text-gray-600 px-4 py-2 rounded-lg hover:bg-gray-100">
                        Cancel
                    </button>
                    <button
                        disabled={saving}
                        onClick={publish}
                        className={`bg-indigo-500 text-white px-5 py-2 rounded-lg
                                  ${saving ? 'opacity-50 cursor-not-allowed'
                                : 'hover:bg-indigo-600'}`}>
                        {saving ? 'Publishing…' : 'Publish'}
                    </button>
                </div>
            </div>
        </div>
    );
}




export default Chat;

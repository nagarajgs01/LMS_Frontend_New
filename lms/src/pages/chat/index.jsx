
import { useState, useRef, useEffect } from 'react';
import SidebarList from './sidebarList';
import { CHAT_SECTION_MAP } from '../../constants/chatSectionMap';
import FileUploadBox from '../../sections/dashboard/new-content/create-content/file-upload';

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


    {/* Open the modal whenever user clicks on announcement */ }
    useEffect(() => {
        if (selectedChatSection === 'announcement') {
            setShowAnnouncement(true);
        }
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
                    onClose={closeAnnouncement}
                    onCreate={() => {
                        setShowAnnouncement(false);
                        setShowCreateAnnouncement(true);
                    }}
                />)}

            {showCreateAnnouncement && (
                <CreateAnnouncementModal
                    onClose={closeAnnouncement}
                    setIsHavingContent={setIsHavingContent}
                />
            )}



        </div>
    );
}

/* Modal component */
function AnnouncementModal({ onClose, onCreate }) {
    useEffect(() => {
        const handler = (e) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [onClose]);

    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => (document.body.style.overflow = '');
    }, []);

    return (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/20">
            <div className="w-[26rem] min-h-[32rem] bg-white rounded-xl shadow-2xl p-4">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4">
                    <h2 className="text-lg font-semibold">Announcement</h2>
                    <div className="flex gap-3 items-center">
                        <button
                            onClick={onCreate}
                            className="bg-indigo-500 text-white px-4 py-1.5 text-sm rounded-lg hover:bg-indigo-600"
                        >
                            Create
                        </button>
                        <button
                            aria-label="Close"
                            onClick={onClose}
                            className="p-1 hover:bg-gray-100 rounded-full"
                        >
                            <img
                                src="/icons/chat/announcement/close-circle.png"
                                className="w-4 h-4"
                                alt="Close"
                            />
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div className="border border-gray-200 rounded-xl px-4 py-5 space-y-5 text-[15px]">
                    {/* Date/Time Row */}
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                        <img src="/icons/chat/announcement/calendar_green.png" className="w-4 h-4" />
                        <span>May 15, 2025 · 19:00</span>

                        {/* People badge with avatar */}
                        <div className="ml-auto flex items-center gap-2">
                            <img
                                src="/icons/chat/announcement/_Avatar item.png"
                                className="w-6 h-6 rounded-full border border-gray-300"
                                alt="avatar"
                            />
                            <button className="flex items-center gap-1 px-2 py-0.5 rounded-md text-xs text-gray-600 bg-gray-100 hover:bg-gray-200">
                                <img src="/icons/chat/announcement/profile-2user.png" className="w-4 h-4" alt="People" />
                                112
                            </button>
                        </div>
                    </div>

                    {/* Title and Description */}
                    <div>
                        <h3 className="font-semibold mb-1">Intro to JS: Drawing & Animation</h3>
                        <p className="text-sm text-gray-600 leading-relaxed">
                            In this course, we’ll be teaching the concepts of the JavaScript language and the cool functions…
                        </p>
                    </div>

                    {/* Deadline and Interested button */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm">
                            <img src="/icons/chat/announcement/calendar_purple.png" className="w-4 h-4" />
                            Thu May 15th · 1:00 AM
                        </div>
                        <button className="flex items-center gap-1 border border-gray-300 bg-gray-100 rounded-lg px-3 py-1 text-sm text-gray-700 hover:bg-gray-200">
                            <img src="/icons/chat/announcement/notification.png" className="w-4 h-4" />
                            Interested
                        </button>
                    </div>

                    <hr className="border-t border-gray-200" />

                    {/* Attachment line */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <img src="/icons/chat/announcement/Group 1231.png" className="w-5 h-6" />
                            <div>
                                <p className="text-sm">ReactJS-for-beginner.pdf</p>
                                <p className="text-xs text-gray-400">4.5 MB</p>
                            </div>
                        </div>
                        <button className="flex items-center gap-1 border border-gray-300 bg-gray-100 rounded-lg px-3 py-1 text-sm text-gray-700 hover:bg-gray-200">
                            <img src="/icons/chat/announcement/directbox-receive.png" className="w-4 h-4" />
                            Download
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
function CreateAnnouncementModal({ onClose, setIsHavingContent }) {
    const textareaRef = useRef(null);
    const handleSelectAll = () => {
        if (textareaRef.current) {
            textareaRef.current.select();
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
                    <button className="bg-indigo-500 text-white px-5 py-2 rounded-lg hover:bg-indigo-600">
                        Publish
                    </button>
                </div>
            </div>
        </div>
    );
}




export default Chat;

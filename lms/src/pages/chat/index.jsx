// Commented out existing chat implementation - preserving for future reference
/*
import { useState, useRef, useEffect } from 'react';
import SidebarList from './sidebarList';
import { CHAT_SECTION_MAP } from '../../constants/chatSectionMap';
import AnnouncementManager from 'src/sections/chat/announcement-main-component';
*/

const Chat = () => {
    /* Commented out existing state and logic - preserving for future reference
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
    */

    const handleOpenChat = () => {
        window.open('http://ec2.dev.xlearnedu.com:4000/', '_blank', 'width=1200,height=800,scrollbars=yes,resizable=yes');
    };

    return (
        <div className="h-[calc(100vh-110px)] w-full flex items-center justify-center bg-gray-50">
            <div className="max-w-2xl mx-auto p-8 bg-white rounded-xl shadow-lg text-center">
                <div className="mb-6">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-3.582 8-8 8a8.955 8.955 0 01-4.126-.98L3 20l1.98-5.874A8.955 8.955 0 013 12c0-4.418 3.582-8 8-8s8 3.582 8 8z" />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Chat Feature</h2>
                    <p className="text-gray-600 mb-6">
                        The chat application cannot be embedded due to security restrictions (X-Frame-Options). 
                        Click below to access the chat in a new window.
                    </p>
                </div>

                <button
                    onClick={handleOpenChat}
                    className="inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-md transition-colors duration-200 gap-2"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    Open Chat Application
                </button>

                <div className="mt-8 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                    <h3 className="text-sm font-semibold text-yellow-800 mb-2">For Developers:</h3>
                    <p className="text-sm text-yellow-700">
                        To enable direct embedding, the chat server at <code className="bg-yellow-100 px-1 rounded">coursistant.com:4000</code> needs to 
                        remove or modify the <code className="bg-yellow-100 px-1 rounded">X-Frame-Options</code> header to allow cross-origin embedding.
                    </p>
                </div>

                {/* Hidden iframe for potential future use when server is configured */}
                <iframe
                    src="http://ec2.dev.xlearnedu.com:4000/"
                    className="hidden"
                    title="Coursistant Chat"
                    allow="microphone; camera; fullscreen; clipboard-read; clipboard-write"
                    referrerPolicy="no-referrer-when-downgrade"
                />
            </div>
        </div>
    );

    /* Commented out existing UI - preserving for future reference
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
                {ContentComponent && <ContentComponent selectedChatSectionParams={selectedChatSectionParams} />}
            </div>
            <AnnouncementManager
                selectedChatSection={selectedChatSection}
                setSelectedChatSection={setSelectedChatSection}
            />
        </div>
    );
    */
}


export default Chat;

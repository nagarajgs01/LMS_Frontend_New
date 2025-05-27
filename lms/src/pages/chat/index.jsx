
import { useState, useRef, useEffect } from 'react';
import SidebarList from './sidebarList';
import { CHAT_SECTION_MAP } from '../../constants/chatSectionMap';
const Chat = () => {
    const [menuOpen, setMenuOpen] = useState(false);
    const dropdownRef = useRef(null);
    const [selectedChatSection, setSelectedChatSection] = useState('ai');
    const [selectedChatSectionParams, setSelectedChatSectionParams] = useState({});
    const Section = CHAT_SECTION_MAP[selectedChatSection];
    const HeaderComponent = Section.header;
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
        <div className="flex h-full text-gray-700">
        {/* Sidebar */}
            <div className="w-72 border border border-[rgba(203,213,224,1)] rounded-l-xl space-y-6">
                {/* Message Dropdown */}
                <div className="relative">
                <button
                    className="w-full cursor-pointer flex items-center justify-between bg-gradient-to-r from-sky-300 via-blue-400 to-indigo-400 text-white px-4 py-4 rounded-tl-xl shadow"
                    onClick={() => setMenuOpen((prev) => !prev)}
                >
                    Message
                    <img src="/icons/chat/arrow-down.png" className="w-4 h-4" />
                </button>
                {menuOpen && (
                    <div ref={dropdownRef} className="absolute top-12 w-[80%] left-1/2 -translate-x-1/2 bg-white rounded-md shadow-md z-10">
                    <div className="px-4 py-2 hover:bg-gray-100 cursor-pointer mt-[5px]">Message</div>
                    <div className="px-4 py-2 hover:bg-gray-100 cursor-pointer mb-[5px]">Members</div>
                    </div>
                )}
                </div>
                {/* Sidebar List */}
                <SidebarList setSelectedChatSection={setSelectedChatSection} setSelectedChatSectionParams={setSelectedChatSectionParams} />
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col border-r border-b border-t border-[rgba(203,213,224,1)] rounded-r-xl">
                {/* Header */}
                <div className="border-b border-[rgba(203,213,224,1)] px-6 py-[11.5px] h-[57px]">
                    {/* Header */}
                    {HeaderComponent && <HeaderComponent params={selectedChatSectionParams}/>}
                </div>
                
                {/* Scrollable Content Area */}
                <div className="flex-1 overflow-y-auto">
                    {ContentComponent && <ContentComponent />}
                </div>
            </div>
        </div>
    );
}
export default Chat;

import ChatHeader from './header';
import ChatContent from './chat-content';
import { useRef } from 'react';
const ChatMainComponent = () => {
    const chatContentRef = useRef();
    const handleAddNewClick = () => {
        if (chatContentRef.current) {
          chatContentRef.current.handleNewChat();
        }
    };
    return (
        <>
            {/* Header */}
            <div className="border-b border-[rgba(203,213,224,1)] px-6 py-[11.5px] h-[57px]">
                <ChatHeader params={ { label: "Chat" } } onAddNew={handleAddNewClick}/>
            </div>
            <ChatContent ref={chatContentRef} />
        </>
    )
}

export default ChatMainComponent;
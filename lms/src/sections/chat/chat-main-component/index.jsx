import ChatHeader from './header';
import ChatContent from './chat-content';
const ChatMainComponent = () => {
    return (
        <>
            {/* Header */}
            <div className="border-b border-[rgba(203,213,224,1)] px-6 py-[11.5px] h-[57px]">
                <ChatHeader params={ { label: "Chat" } }/>
            </div>
            <ChatContent />
        </>
    )
}

export default ChatMainComponent;
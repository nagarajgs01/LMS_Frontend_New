import styles from './styles.module.scss';
import ChatHeader from './header';
const ChatMainComponent = () => {
    const chatIcons = [
        { src: "icons/chat/cut.png", alt: "cut"},
        { src: "icons/chat/gallery.png", alt: "gallery"},
        { src: "icons/chat/document.png", alt: "document"},
        { src: "icons/chat/link.png", alt: "link"},
        { src: "icons/chat/video-square.png", alt: "video-square"}
      ];
    return (
        <>
            {/* Header */}
            <div className="border-b border-[rgba(203,213,224,1)] px-6 py-[11.5px] h-[57px]">
                <ChatHeader params={ { label: "Chat" } }/>
            </div>
            {/* Content */}
            <div className='flex flex-col flex-1 p-2 h-full'>
                <div className="flex-1 flex flex-col justify-end items-start text-left mb-8 ml-3">
                    <h1 className="text-2xl font-bold">Welcome back, Michael! 👋</h1>
                <p className="text-sm text-gray-500 mt-2">Every small step forward brings you closer to your big dream.</p>
            </div>
            {/* Input */}
            <div className={styles.chatInputContainer}>
                <div className={styles.chatCourse}>
                <img className={styles.chatCourseIcon} src="icons/ai_course.png" alt="ai-course"/>
                <div className={styles.chatCourseInfo}>
                    <p>AI Course</p>
                </div>
                </div>
                <div className={styles.chatInputMessage}>
                <textarea className={styles.chatTextarea} placeholder="Ask AI anything..." rows={3} />
                </div>
                <div className={styles.chatFooter}>
                {chatIcons.map((icon, index) => (
                    <img className={styles.chatFooterIcon} key={index} src={icon.src} alt={icon.alt} />
                ))}
                <div className={styles.spacer} />
                <div className={styles.chatFooterSend}>
                    Send
                    <img src="icons/chat/send-star.png" alt="send-star"/>
                </div>
                </div>
                </div>
            </div>
        </>
    )
}

export default ChatMainComponent;
import React from "react";
import styles from "./styles.module.scss"; // Import the SCSS file
import ChatContent from "../../../../chat/chat-main-component/chat-content";

const ChatComponent = ({setIsChatbotOpen}) => {
  const chatIcons = [
    { src: "/icons/chat/cut.png", alt: "cut"},
    { src: "/icons/chat/gallery.png", alt: "gallery"},
    { src: "/icons/chat/document.png", alt: "document"},
    { src: "/icons/chat/link.png", alt: "link"},
    { src: "/icons/chat/video-square.png", alt: "video-square"}
  ];
  return (
    <div className={styles.chatContainer}>
      {/* Header */}
      <div className={styles.chatHeader}>
        <img className={styles.chatMenu} src="/icons/chat/menu.png" alt="chat-menu"/>
        <div className={styles.chatTitle}>
            <h1 className="text-[1.5rem] font-medium">New Chat</h1>            
        </div>
        <div className={styles.spacer} />
        <button className={styles.glassButton}>
          <img className="w-[1.3rem]" src="/icons/chat/add_plus.png" alt="plus"/>
          <span className="text-[1rem]">New</span>
        </button>
        <button className={styles.glassButton} onClick={() => {
          setIsChatbotOpen(false);
        }}>
          <img className="w-[1.3rem]" src="/icons/add-content/close-circle.png" alt="plus"/>
        </button>
      </div>
      {/* Horizontal Line */}
      {/* <div className="w-full mt-2 h-[1px] border-t border-dashed border-[rgba(226,232,240,1)]" />
       */}
      <div className={styles.horizontalLine} />

      <ChatContent isSummary={true} />
      {/* <div className={styles.chatContent}> */}
      {/* </div> */}
    </div>
  );
};

export default ChatComponent;

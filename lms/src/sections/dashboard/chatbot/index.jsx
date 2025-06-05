import React from "react";
import styles from "./styles.module.scss"; // Import the SCSS file
import ChatContent from 'src/sections/chat/chat-main-component/chat-content';
const ChatComponent = () => {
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
      </div>
      {/* Horizontal Line */}
      <div className={styles.horizontalLine} />
      <ChatContent isIntroTop={true} />
    </div>
  );
};

export default ChatComponent;

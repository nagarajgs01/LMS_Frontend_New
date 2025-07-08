import React from "react";
import styles from "./styles.module.scss"; // Import the SCSS file
import ChatContent from 'src/sections/chat/chat-main-component/chat-content';
const ChatComponent = () => {
  return (
    <div className={styles.chatContainer}>
      <ChatContent isIntroTop={true} isDashboard={true} />
    </div>
  );
};

export default ChatComponent;

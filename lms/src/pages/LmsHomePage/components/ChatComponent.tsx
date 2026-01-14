import styles from "./ChatComponent.module.scss";
import ChatContent from '@/sections/chat/chat-main-component/chat-content.jsx';

const ChatComponent = () => {
  return (
    <div className={styles.chatContainer}>
      <ChatContent isIntroTop={true} isDashboard={true}/>
    </div>
  );
};

export default ChatComponent;

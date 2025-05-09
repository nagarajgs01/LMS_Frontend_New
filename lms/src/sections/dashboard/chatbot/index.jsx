import React from "react";
import styles from "./styles.module.scss"; // Import the SCSS file

const ChatComponent = () => {
  const chatIcons = [
    { src: "icons/chat/cut.png", alt: "cut"},
    { src: "icons/chat/gallery.png", alt: "gallery"},
    { src: "icons/chat/document.png", alt: "document"},
    { src: "icons/chat/link.png", alt: "link"},
    { src: "icons/chat/video-square.png", alt: "video-square"}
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
          <img className="w-[1.3rem]" src="icons/chat/add_plus.png" alt="plus"/>
          <span className="text-[1rem]">New</span>
        </button>
      </div>
      {/* Horizontal Line */}
      {/* <div className="w-full mt-2 h-[1px] border-t border-dashed border-[rgba(226,232,240,1)]" />
       */}
      <div className={styles.horizontalLine} />
      <h1 className="text-[2.5rem] font-medium">
          Welcome back, <br></br> Mia ! 👋
      </h1>
      <p style={{ fontSize: "1.3rem", fontWeight: "400", color: "rgba(113, 128, 150, 1)" }}>Every small step forward brings you closer to your big dream.</p>
      <div className={styles.spacer} />  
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
  );
};

export default ChatComponent;

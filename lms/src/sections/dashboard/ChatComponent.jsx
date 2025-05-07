import React from "react";
import "./ChatComponent.scss"; // Import the SCSS file

const ChatComponent = () => {
  const chatIcons = [
    { src: "icons/chat/cut.png", alt: "cut"},
    { src: "icons/chat/gallery.png", alt: "gallery"},
    { src: "icons/chat/document.png", alt: "document"},
    { src: "icons/chat/link.png", alt: "link"},
    { src: "icons/chat/video-square.png", alt: "video-square"}
  ];
  return (
    <div className="chat-container">
      {/* Header */}
      <div className="chat-header">
        <img className="chat-menu" src="/icons/chat/menu.png" alt="chat-menu"/>
        <div className="chat-title">
            <h1 className="text-[1.5rem] font-medium">New Chat</h1>            
        </div>
        <div className="spacer" />
        <button className="glass-button">
          <img className="w-[1.3rem]" src="icons/chat/add_plus.png" alt="plus"/>
          <span className="text-[1rem]">New</span>
        </button>
      </div>
      {/* Horizontal Line */}
      {/* <div className="w-full mt-2 h-[1px] border-t border-dashed border-[rgba(226,232,240,1)]" />
       */}
      <div className="horizontal-line" />
      <h1 className="text-[2.5rem] font-medium">
          Welcome back, <br></br> Mia ! 👋
      </h1>
      <p style={{ fontSize: "1.3rem", fontWeight: "400", color: "rgba(113, 128, 150, 1)" }}>Every small step forward brings you closer to your big dream.</p>
      <div className="spacer" />  
      <div className="chat-input-container">
        <div className="chat-course">
          <img className="chat-course-icon" src="icons/ai_course.png" alt="ai-course"/>
          <div className="chat-course-info">
            <p>AI Course</p>
          </div>
        </div>
        <div className="chat-input-message">
          <textarea className="chat-textarea" placeholder="Ask AI anything..." rows={3} />
        </div>
        <div className="chat-footer">
          {chatIcons.map((icon, index) => (
            <img className="chat-footer-icon" key={index} src={icon.src} alt={icon.alt} />
          ))}
          <div className="spacer" />
          <div className="chat-footer-send">
            Send
            <img src="icons/chat/send-star.png" alt="send-star"/>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatComponent;

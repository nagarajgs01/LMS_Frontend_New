
import styles from './styles.module.scss';
import { useState, useRef, useEffect } from 'react';
import TypingText from "../../../utils/typing-text";
import { renderMessageText } from '../../../utils/render-message-text';
import { useAuth } from '../../../contexts/AuthContext';

const ChatContent = ( { isIntroTop = false, isSummary = false } ) => {
    const { user } = useAuth();
    const [imageSrc, setImageSrc] = useState(null);
    const fileInputRef = useRef(null);
    const [isWriting, setIsWriting] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const chatIcons = [
        { src: "/icons/chat/cut.png", alt: "cut"},
        { src: "/icons/chat/gallery.png", alt: "gallery"},
        { src: "/icons/chat/document.png", alt: "document"},
        { src: "/icons/chat/link.png", alt: "link"},
        { src: "/icons/chat/video-square.png", alt: "video-square"}
      ];
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const handleSend = () => {
        if (!input.trim()) return;

        const newMessages = [...messages, { text: input, sender: 'user', imageSrc: imageSrc || null }];
        setMessages(newMessages);
        setInput('');
        removeImage();

        // Simulate AI reply
        setIsLoading(true);
        setTimeout(() => {
            setIsLoading(false);
            setMessages(prev => [...prev, { text: "Hi Young Cho, I'm here to help you with your questions.", sender: 'chatbot' }]);
            setIsWriting(true);
        }, 5000);
    };
    const handleIconClick = (icon) => {
        if (icon.alt === 'gallery') {
            fileInputRef.current.click(); // Trigger file input
        }
    };
    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = () => {
            setImageSrc(reader.result);
          };
          reader.readAsDataURL(file);
        }
    };
    const removeImage = () => {
        setImageSrc(null);
        fileInputRef.current.value = ""; // Clear the file input
    };

    useEffect(() => {
        const handlePaste = (event) => {
          const items = event.clipboardData?.items;
          if (!items) return;
      
          for (const item of items) {
            if (item.type.indexOf("image") === 0) {
              const file = item.getAsFile();
              const reader = new FileReader();
              reader.onload = (e) => {
                setImageSrc(e.target.result); // same as when uploaded via file input
              };
              reader.readAsDataURL(file);
              event.preventDefault(); // stop browser from inserting image in text input
              break;
            }
          }
        };
      
        window.addEventListener("paste", handlePaste);
        return () => window.removeEventListener("paste", handlePaste);
      }, []);

    return (  
        <div className='flex flex-col flex-1 p-2 h-full'>
        { messages.length === 0 ? (
            isSummary ? (
                <div className="flex-1 flex flex-col justify-start mb-8 ml-3">
                    <div className="cursor-pointer hover:bg-[#EDF2F7] transition-all duration-300 flex items-center p-4 border border-[rgba(226,232,240,1)] rounded-xl  bg-transparent max-w-xl">
                        <div className="flex-1">
                            <h3 className="text-lg text-gray-900 mb-1">Summarize it for me</h3>
                            <p className="text-sm text-[rgba(160,174,192,1)]">
                            Ripan will summarize this material as clearly as possible.
                            </p>
                        </div>
                        <div className="ml-3 mt-1">
                            <img src="/icons/roster/suggestion.png" alt="suggestion" />
                        </div>
                    </div>
                </div>
            ) : (
                <div className={`flex-1 flex flex-col items-start text-left mb-8 ml-3 ${isIntroTop ? 'justify-start' : 'justify-end'}`}>
                    <h1 className="text-2xl font-bold">Welcome back, {user?.name}! 👋</h1>
                    <p className="text-sm text-gray-500 mt-2">Every small step forward brings you closer to your big dream.</p>
                </div>
            )
        ) : (
            <div className="flex-1 flex flex-col gap-3 overflow-y-auto p-4">
                {messages.map((msg, index) => (
                <div
                    key={index}
                    className={`max-w-[70%] px-4 py-2 rounded-xl text-base whitespace-pre-wrap break-words ${
                    msg.sender === 'user' ? 'self-end bg-blue-100' : 'self-start bg-[rgb(203,209,241)]'
                    }`}
                >
                    {msg.imageSrc && (
                        <img
                            src={msg.imageSrc}
                            alt="attached"
                            className="mb-2 max-w-full rounded"
                        />
                    )}
                    
                    {isWriting && index === messages.length - 1 ? (
                            <TypingText
                            text={msg.text}
                            speed={5} // 500ms
                            onDone={() => setIsWriting(false)}
                        />
                        ) : (
                        <div className="whitespace-pre-line text-base text-gray-900">
                            {renderMessageText(msg.text)}
                        </div>
                        )
                    } 
                </div>
                ))}
                {isLoading && (
                    <div className="max-w-[70%] px-4 py-2 rounded-xl text-base whitespace-pre-wrap break-words self-start bg-[rgb(203,209,241)]">
                    <div className="whitespace-pre-line text-base text-gray-900">
                        <img src="/icons/chat/msg_loading.gif" alt="loading" style={{ width: '4rem', margin: '0.4rem' }}/>
                    </div>
                    </div>
                )}
            </div>
        )}
        {/* Input */}
        <div className={styles.chatInputContainer}>
            <div className={styles.chatCourse}>
                <img className={styles.chatCourseIcon} src="/icons/ai_course.png" alt="ai-course"/>
                <div className={styles.chatCourseInfo}>
                    <p>AI Course</p>
                </div>
            </div>
            <div className={styles.chatInputMessage}>
                {/* Hidden file input */}
                <input
                    type="file"
                    ref={fileInputRef}
                    style={{ display: "none" }}
                    onChange={handleFileChange}
                    accept="image/*"
                />

                {/* Image Preview */}
                {imageSrc && (
                    <div className="relative w-18 h-18 mb-2 mt-2">
                        <img
                            src={imageSrc}
                            alt="preview"
                            className="w-full h-full object-cover rounded"
                        />
                        <button
                            onClick={removeImage}
                            className="cursor-pointer absolute top-[-3px] right-[-3px] bg-black border rounded-full px-[6px] text-white text-sm"
                        >
                            ×
                        </button>
                    </div>
                )}
                <textarea
                    className={styles.chatTextarea}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault(); // prevents newline
                        handleSend();
                        }
                    }}
                    placeholder="Ask AI anything..."
                    rows={3}
                />
            </div>
            <div className={styles.chatFooter}>
                {chatIcons.map((icon, index) => (
                    <img className={styles.chatFooterIcon} key={index} src={icon.src} alt={icon.alt} onClick={() => handleIconClick(icon)} />
                ))}
                <div className={styles.spacer} />
                <div className={styles.chatFooterSend} onClick={handleSend}>
                    Send
                    <img src="/icons/chat/send-star.png" alt="send-star"/>
                </div>
            </div>
        </div>
    </div>
    )
}

export default ChatContent;
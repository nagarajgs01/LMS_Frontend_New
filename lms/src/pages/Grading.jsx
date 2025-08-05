import { useState, useRef, useEffect } from "react";
import "./Grading.scss";
import "./GradingPopup.scss";
import CircularProgress from "../sections/grading/CircularProgress";
import axios from "axios";
import { useAuth } from "../contexts/AuthContext";
import { createPortal } from "react-dom";

// Dummy course list, replace with API later
const courseOptions = [
    { id: 1, code: "CS01", name: "Computer Science" },
    { id: 2, code: "BIO04", name: "Biology" },
];

const fileOptions = [
    { id: "homework", label: "Homework" },
    { id: "assignments", label: "Assignments" },
    { id: "inclass", label: "In Class ICE" },
];

// Download popup

function DownloadPopup({ isOpen, onClose, items = [] }) {
    const [isBatch, setIsBatch] = useState(false);
    const [selectedIds, setSelectedIds] = useState(() => new Set());
    const [pressedId, setPressedId] = useState(null); // only while mouse is down

    useEffect(() => {
        if (!isOpen) return;
        const onEsc = (e) => e.key === "Escape" && onClose?.();
        document.addEventListener("keydown", onEsc);
        return () => document.removeEventListener("keydown", onEsc);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const close = () => onClose?.();

    const toggleBatch = () => {
        setIsBatch((v) => !v);
        setSelectedIds(new Set());
    };

    const toggleSelect = (id) => {
        setSelectedIds((prev) => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    };

    const selectAll = () => setSelectedIds(new Set(items.map((i) => i.id)));
    const clearAll = () => setSelectedIds(new Set());

    const hasSelection = selectedIds.size > 0;

    const onRowDownloadMouseDown = (id) => {
        setPressedId(id);
        // placeholder for API later
        console.log("Download item:", id);
    };
    const clearPressed = () => setPressedId(null);

    const onBatchDownload = () => {
        console.log("Batch download:", Array.from(selectedIds));
    };

    const modal = (
        <div
            className="download-popup-overlay"
            onClick={(e) => {
                if (e.target === e.currentTarget) close();
            }}
        >
            <div
                className="download-popup"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="download-header">
                    <h3>Download</h3>

                    <button
                        type="button"
                        className="batch-toggle-link"
                        onClick={toggleBatch}
                        title="Batch Download"
                    >
                        {isBatch ? "Done" : "Batch Download"}
                    </button>

                    <button
                        type="button"
                        className="download-close"
                        onClick={close}
                        aria-label="Close"
                    >
                        ×
                    </button>
                </div>

                <div className="download-list">
                    {items.map((it) => (
                        <div key={it.id} className={`dl-row ${isBatch ? "batch" : ""}`}>
                            {isBatch && (
                                <div
                                    className={`cube ${selectedIds.has(it.id) ? "checked" : ""}`}
                                    onClick={() => toggleSelect(it.id)}
                                    role="checkbox"
                                    aria-checked={selectedIds.has(it.id)}
                                    tabIndex={0}
                                    onKeyDown={(e) => {
                                        if (e.key === " " || e.key === "Enter") {
                                            e.preventDefault();
                                            toggleSelect(it.id);
                                        }
                                    }}
                                >
                                    {selectedIds.has(it.id) ? "×" : ""}
                                </div>
                            )}

                            <img
                                className="dl-avatar"
                                src={it.student_profile || "/icons/grading/avatar_base.png"}
                                alt=""
                            />
                            <div className="dl-info">
                                <div className="dl-name">{it.student_name}</div>
                                <div className="dl-email">{it.student_email}</div>
                            </div>

                            <button
                                type="button"
                                className={`dl-btn ${pressedId === it.id ? "active" : ""}`}
                                onMouseDown={() => onRowDownloadMouseDown(it.id)}
                                onMouseUp={clearPressed}
                                onMouseLeave={clearPressed}
                            >
                                Download
                            </button>
                        </div>
                    ))}
                </div>

                {isBatch && (
                    <div className="download-footer">
                        <button className="mini ghost" onClick={selectAll}>
                            Select All
                        </button>
                        <button
                            className="mini ghost"
                            onClick={clearAll}
                            disabled={!hasSelection}
                            aria-disabled={!hasSelection}
                        >
                            Clear all
                        </button>
                        <div className="spacer" />
                        <button className="mini primary" onClick={onBatchDownload}>
                            Batch Download
                        </button>
                    </div>
                )}

            </div>
        </div>
    );

    return createPortal(modal, document.body);
}

function NotifyPopup({ isOpen, onClose, onSend, onSaveDraft }) {
    const [title, setTitle] = useState("");
    const [message, setMessage] = useState("");
    const [recipient, setRecipient] = useState("submitted");
    const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
    const [time, setTime] = useState("00:00");

    useEffect(() => {
        if (!isOpen) return;
        const esc = (e) => e.key === "Escape" && onClose?.();
        document.addEventListener("keydown", esc);
        return () => document.removeEventListener("keydown", esc);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const close = () => onClose?.();

    const modal = (
        <div
            className="notify-popup-overlay"
            onClick={(e) => {
                // close only if user clicks the backdrop
                if (e.target === e.currentTarget) close();
            }}
        >
            <div className="notify-popup" onClick={(e) => e.stopPropagation()}>
                <div className="notify-header">
                    <h3>Create Notification</h3>
                    <button
                        type="button"
                        className="notify-close"
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            close();
                        }}
                        aria-label="Close"
                    >
                        ×
                    </button>
                </div>

                <div className="notify-body">
                    <div className="field">
                        <label>Notification Title</label>
                        <input
                            type="text"
                            placeholder="Enter a title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </div>

                    <div className="field">
                        <label>Notification Message</label>
                        <div className="editor">
                            <div className="toolbar">
                                <button type="button"><b>B</b></button>
                                <button type="button"><i>I</i></button>
                                <button type="button"><u>U</u></button>
                                <button type="button">T</button>
                            </div>
                            <textarea
                                placeholder="Comment..."
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="field">
                        <label>Select Recipients</label>
                        <div className="radio-group">
                            <label>
                                <input
                                    type="radio"
                                    name="recipient"
                                    value="submitted"
                                    checked={recipient === "submitted"}
                                    onChange={() => setRecipient("submitted")}
                                />
                                Submitted assignment
                            </label>
                            <label>
                                <input
                                    type="radio"
                                    name="recipient"
                                    value="not-submitted"
                                    checked={recipient === "not-submitted"}
                                    onChange={() => setRecipient("not-submitted")}
                                />
                                Not Submitted assignment
                            </label>
                            <label>
                                <input
                                    type="radio"
                                    name="recipient"
                                    value="late"
                                    checked={recipient === "late"}
                                    onChange={() => setRecipient("late")}
                                />
                                Late submission
                            </label>
                        </div>
                    </div>

                    <div className="field date-time-row">
                        <div className="date">
                            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                        </div>
                        <div className="time">
                            <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
                        </div>
                    </div>
                </div>

                <div className="notify-footer">
                    <button
                        className="btn secondary"
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            onSaveDraft?.({ title, message, recipient, date, time });
                            close();
                        }}
                    >
                        Save as Draft
                    </button>
                    <button
                        className="btn primary"
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            onSend?.({ title, message, recipient, date, time });
                            close();
                        }}
                    >
                        Send
                    </button>
                </div>
            </div>
        </div>
    );

    return createPortal(modal, document.body);
}


function CourseMenu({ anchorRef, visible, onSelect, close }) {
    const menuRef = useRef(null);

    useEffect(() => {
        if (!visible) return;
        const handle = (e) => {
            if (
                !menuRef.current?.contains(e.target) &&
                !anchorRef.current?.contains(e.target)
            )
                close();
        };
        const esc = (e) => e.key === "Escape" && close();
        document.addEventListener("mousedown", handle);
        document.addEventListener("keydown", esc);
        return () => {
            document.removeEventListener("mousedown", handle);
            document.removeEventListener("keydown", esc);
        };
    }, [visible, close, anchorRef]);

    if (!visible) return null;

    return (
        <ul ref={menuRef} className="dropdown-menu course-dropdown" role="menu">
            {courseOptions.map((c) => (
                <li
                    key={c.id}
                    role="menuitem"
                    onClick={() => {
                        onSelect(c);
                        close();
                    }}
                >
                    [{c.code}]{c.name}
                </li>
            ))}
        </ul>
    );
}

function FileMenu({ anchorRef, visible, onSelect, close }) {
    const menuRef = useRef(null);

    useEffect(() => {
        if (!visible) return;
        const handle = (e) => {
            if (
                !menuRef.current?.contains(e.target) &&
                !anchorRef.current?.contains(e.target)
            )
                close();
        };
        const esc = (e) => e.key === "Escape" && close();
        document.addEventListener("mousedown", handle);
        document.addEventListener("keydown", esc);
        return () => {
            document.removeEventListener("mousedown", handle);
            document.removeEventListener("keydown", esc);
        };
    }, [visible, close, anchorRef]);

    if (!visible) return null;

    return (
        <ul ref={menuRef} className="dropdown-menu file-dropdown" role="menu">
            {fileOptions.map((f) => (
                <li
                    key={f.id}
                    role="menuitem"
                    onClick={() => {
                        onSelect(f);
                        close();
                    }}
                >
                    {f.label}
                </li>
            ))}
        </ul>
    );
}

function MoreMenu({ onBatchDownload, onBatchRating, anchorRef, close }) {
    const menuRef = useRef(null);

    useEffect(() => {
        const handle = (e) => {
            if (
                !menuRef.current?.contains(e.target) &&
                !anchorRef.current?.contains(e.target)
            ) close();
        };
        const esc = (e) => e.key === "Escape" && close();
        document.addEventListener("mousedown", handle);
        document.addEventListener("keydown", esc);
        return () => {
            document.removeEventListener("mousedown", handle);
            document.removeEventListener("keydown", esc);
        };
    }, [close, anchorRef]);

    return (
        <ul ref={menuRef} className="dropdown-menu" role="menu">
            <li onClick={onBatchDownload} role="menuitem">Batch Download</li>
            <li onClick={onBatchRating} role="menuitem">Batch Grade</li>
        </ul>
    );
}

const GradingPopup = ({ isOpen, onClose }) => {
    const [score, setScore] = useState(80);

    if (!isOpen) return null;

    const handleOverlayClick = (e) => {
        if (e.target.className === 'grading-popup-overlay') {
            onClose();
        }
    };

    const handlePopupClick = (e) => {
        e.stopPropagation();
    };


    return (
        <div className="grading-popup-overlay" onClick={handleOverlayClick}>
            <div className="grading-popup" onClick={handlePopupClick}>
                <div className="popup-header">
                    <span>Score</span>
                    <button className="close-button" onClick={onClose}>
                        ×
                    </button>
                </div>
                <div className="score-container">
                    <div className="score-slider">
                        <input
                            type="range"
                            min="0"
                            max="100"
                            value={score}
                            onChange={(e) => setScore(e.target.value)}
                            className="slider"
                        />
                        <div className="score-labels">
                            <span>10</span>
                            <span>25</span>
                            <span>50</span>
                            <span>75</span>
                            <span>100</span>
                        </div>
                    </div>
                    <div className="score-input">
                        <input
                            type="number"
                            value={score}
                            onChange={(e) => setScore(e.target.value)}
                            min="0"
                            max="100"
                        />
                        <button className="auto-grade">Auto Grade</button>
                    </div>
                </div>
                <div className="comments-section">
                    <span>Comments</span>
                    <textarea placeholder="Add your comments here..."></textarea>
                    <div className="ai-comments">
                        <img src="/icons/grading/ai_comments.png" alt="AI" />
                        <button className="ai-comments-button">AI Comments</button>
                    </div>
                </div>
                <div className="upload-section">
                    <span>Upload files</span>
                    <div className="upload-box">
                        <input
                            type="file"
                            id="file-upload"
                            accept=".jpg,.png"
                            style={{ display: 'none' }}
                            onChange={(e) => {
                                const files = e.target.files;
                                if (files && files.length > 0) {
                                    // Check file size
                                    if (files[0].size > 500 * 1024) { // 500kb in bytes
                                        alert('File size exceeds 500kb limit');
                                        return;
                                    }
                                    // Handle the file upload here
                                    console.log('File selected:', files[0].name);
                                }
                            }}
                        />
                        <img src="/icons/grading/upload.png" alt="Upload" />
                        <p>Drag and drop files here or <span className="choose-link" onClick={() => document.getElementById('file-upload').click()}>choose</span> file to upload</p>
                    </div>
                </div>
                <div className="popup-footer">
                    <button className="cancel" onClick={onClose}>Cancel</button>
                    <button className="publish">Publish</button>
                </div>
            </div>
        </div>
    );
};

const ChatModal = ({ isOpen, onClose, studentName, studentEmail }) => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [imageSrc, setImageSrc] = useState(null);
    const [imageFileObj, setImageFileObj] = useState(null);
    const [fileObj, setFileObj] = useState(null);
    const imageInputRef = useRef(null);
    const fileInputRef = useRef(null);
    const bottomRef = useRef(null);
    const containerRef = useRef(null);
    const { user } = useAuth();
    const VITE_CHAT_API_DOMAIN = import.meta.env.VITE_CHAT_API_DOMAIN_NAME;

    const chatIcons = [
        { src: "/icons/grading/gallery.png", alt: "picture" },
        { src: "/icons/grading/hyperlink.png", alt: "hyperlink" },
        { src: "/icons/grading/ping.png", alt: "ping" },
        { src: "/icons/grading/smiley.png", alt: "emoji" }
    ];

    const getBrowserTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Los_Angeles';

    const isImageFile = (fileName) => {
        if (!fileName || typeof fileName !== 'string') return false;
        const ext = fileName.split('.').pop().toLowerCase();
        const isImageExt = ['png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp'].includes(ext);
        const endsWithBlob = fileName.toLowerCase().endsWith('blob');
        return isImageExt || endsWithBlob;
    };

    const getFileIcon = (fileName) => {
        if (!fileName || typeof fileName !== 'string') return null;
        const ext = fileName.split('.').pop().toLowerCase();
        switch (ext) {
            case 'pdf':
                return "/icons/add-content/pdf.png";
            case 'ppt':
            case 'pptx':
                return "/icons/add-content/ppt.png";
            case 'doc':
            case 'docx':
                return "/icons/add-content/doc.png";
            default:
                return "/icons/add-content/directbox-send.png";
        }
    };

    const handleIconClick = (icon) => {
        if (icon.alt === 'gallery') {
            imageInputRef.current.click();
        } else if (icon.alt === 'document') {
            fileInputRef.current.click();
        }
    };

    const handleImageChange = (event) => {
        const file = event.target.files[0];
        setImageFileObj(file);
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setImageSrc(e.target.result);
            };
            reader.readAsDataURL(file);
            event.preventDefault();
        }
    };

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            setFileObj(file);
        }
    };

    const removeImage = () => {
        setImageSrc(null);
        setImageFileObj(null);
        imageInputRef.current.value = "";
    };

    const removeFile = () => {
        setFileObj(null);
        fileInputRef.current.value = "";
    };

    const handleSend = async () => {
        if (!input.trim()) return;

        const newMessages = [...messages, { text: input, sender: 'user', imageSrc: imageSrc || null, fileObj: fileObj || null }];
        setMessages(newMessages);
        setInput('');
        const tempImageFileObj = imageFileObj;
        const tempFileObj = fileObj;
        removeImage();
        removeFile();

        setIsLoading(true);
        const formData = new FormData();
        formData.append('courseId', '0');
        formData.append('query', input);
        formData.append('dialogueId', '-1');
        formData.append('userId', user.id);
        if (tempImageFileObj) {
            formData.append('file', tempImageFileObj);
        } else if (tempFileObj) {
            formData.append('file', tempFileObj);
        }

        try {
            const response = await axios.post(`${VITE_CHAT_API_DOMAIN}/query`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'X-Timezone': getBrowserTimeZone(),
                    'token': user.accessToken
                },
            });

            setIsLoading(false);
            const newMessage = {
                text: response.data.data.answer,
                sender: 'chatbot',
                imageSrc: response.data.data.imageBase64 ? response.data.data.imageBase64 === "null" ? null : `data:image/png;base64,${response.data.data.imageBase64}` : null
            };
            setMessages(prev => [...prev, newMessage]);

        } catch (error) {
            console.error('Error during submission:', error);
            setIsLoading(false);
        }
    };

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    useEffect(() => {
        const handlePaste = (event) => {
            const items = event.clipboardData?.items;
            if (!items) return;

            for (const item of items) {
                if (item.type.indexOf("image") === 0) {
                    const file = item.getAsFile();
                    setImageFileObj(file);
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        setImageSrc(e.target.result);
                    };
                    reader.readAsDataURL(file);
                    event.preventDefault();
                    break;
                } else if (item.type.indexOf("application") === 0) {
                    const file = item.getAsFile();
                    setFileObj(file);
                    event.preventDefault();
                    break;
                }
            }
        };

        window.addEventListener("paste", handlePaste);
        return () => window.removeEventListener("paste", handlePaste);
    }, []);

    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const handleOverlayClick = (e) => {
        // Close modal when clicking on the overlay (outside the modal content)
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    const handlePopupClick = (e) => {
        e.stopPropagation();
    };

    return (
        <div className="chat-modal-overlay" onClick={(e) => { console.log('ChatModal overlay clicked'); onClose(); }}>
            <div className="chat-modal" onClick={handlePopupClick} style={{ pointerEvents: 'auto' }}>
                <div className="chat-header" onClick={(e) => e.stopPropagation()}>
                    <div className="chat-user-info">
                        <img src="/icons/grading/avatar_base.png" alt="profile" className="chat-user-avatar" />
                        <div>
                            <h3>{studentName}</h3>
                        </div>
                    </div>
                    <div className="chat-actions">
                        <img src="/icons/grading/video.png" alt="Video Call" className="chat-action-icon" />
                        <img src="/icons/grading/microphone.png" alt="Add Contact" className="chat-action-icon" />
                        <button 
                            className="chat-close-button" 
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                onClose();
                            }}
                            title="Close"
                        >
                            ×
                        </button>
                    </div>
                </div>

                <div className="chat-content" onClick={(e) => e.stopPropagation()}>
                    <div className="chat-messages" ref={containerRef}>
                        {messages.length === 0 ? (
                            <div className="flex-1 flex flex-col items-start text-left mb-8 ml-3 justify-end">
                                <h1 className="text-2xl font-bold">Welcome back, {user?.name}! 👋</h1>
                                <p className="text-sm text-gray-500 mt-2">
                                    Every small step forward brings you closer to your big dream.
                                </p>
                            </div>
                        ) : (
                            <>
                                {messages.map((msg, index) => (
                                    <div
                                        key={index}
                                        className={`max-w-[70%] px-4 py-2 rounded-xl text-base whitespace-pre-wrap break-words ${msg.sender === 'user' ? 'self-end bg-blue-100' : 'self-start bg-[rgb(203,209,241)]'}`}
                                    >
                                        {msg.imageSrc && (
                                            <img src={msg.imageSrc} alt="attached" className="mb-2 max-w-full rounded" />
                                        )}

                                        {msg.fileObj && (
                                            <div className="relative mb-2 mt-2 rounded-lg border border-[rgba(226,232,240,1)] w-fit">
                                                <div className="flex items-center gap-2">
                                                    <img src={getFileIcon(msg.fileObj.name)} alt="file type icon" />
                                                    <span className="text-sm text-gray-800">{msg.fileObj.name}</span>
                                                </div>
                                            </div>
                                        )}

                                        <div className="whitespace-pre-line text-base text-gray-900">
                                            {msg.text}
                                        </div>
                                    </div>
                                ))}

                                {isLoading && (
                                    <div className="max-w-[70%] px-4 py-2 rounded-xl text-base whitespace-pre-wrap break-words self-start bg-[rgb(203,209,241)]">
                                        <div className="whitespace-pre-line text-base text-gray-900">
                                            <img
                                                src="/icons/chat/msg_loading.gif"
                                                alt="loading"
                                                style={{ width: '4rem', margin: '0.4rem' }}
                                            />
                                        </div>
                                    </div>
                                )}
                                <div ref={bottomRef} />
                            </>
                        )}
                    </div>
                </div>

                <div className="chat-input-area" onClick={(e) => e.stopPropagation()}>
                    <div className="chat-input-container">
                        <div className="chat-input-message">
                            <input
                                type="file"
                                ref={imageInputRef}
                                style={{ display: 'none' }}
                                onChange={handleImageChange}
                                accept="image/*"
                            />
                            <input
                                type="file"
                                ref={fileInputRef}
                                style={{ display: 'none' }}
                                onChange={handleFileChange}
                            />

                            {imageSrc && (
                                <div className="relative w-18 h-18 mb-2 mt-2">
                                    <img src={imageSrc} alt="preview" className="w-full h-full object-cover rounded" />
                                    <button
                                        onClick={removeImage}
                                        className="cursor-pointer absolute top-[-3px] right-[-3px] bg-black border rounded-full px-[6px] text-white text-sm"
                                    >
                                        ×
                                    </button>
                                </div>
                            )}

                            {fileObj && (
                                <div className="relative mb-2 mt-2 rounded-lg p-2 border border-[rgba(226,232,240,1)] w-fit">
                                    <div className="flex items-center gap-2">
                                        <img src={getFileIcon(fileObj.name)} alt="file type icon" />
                                        <span className="text-sm text-gray-800">{fileObj.name}</span>
                                    </div>
                                    <button
                                        onClick={removeFile}
                                        className="cursor-pointer absolute top-[-3px] right-[-3px] bg-black border rounded-full px-[6px] text-white text-sm"
                                    >
                                        ×
                                    </button>
                                </div>
                            )}

                            <textarea
                                className="chat-textarea"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleSend();
                                    }
                                }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    console.log('Textarea clicked!');
                                }}
                                onFocus={(e) => {
                                    console.log('Textarea focused!');
                                }}
                                placeholder="Ask AI anything..."
                                rows={3}
                                style={{
                                    cursor: 'text',
                                    pointerEvents: 'auto',
                                    position: 'relative',
                                    zIndex: 10
                                }}
                            />
                        </div>

                        <div className="chat-footer">
                            <div className="spacer" />
                            {chatIcons.map((icon, idx) => (
                                <img
                                    key={idx}
                                    className="chat-footer-icon"
                                    src={icon.src}
                                    alt={icon.alt}
                                    onClick={() => handleIconClick(icon)}
                                />
                            ))}
                            <div className="chat-footer-send" onClick={handleSend}>
                                Send
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const ReviewModal = ({ isOpen, onClose, studentName, studentEmail }) => {
    console.log('ReviewModal render:', { isOpen, studentName, studentEmail });

    const [score, setScore] = useState(80);
    const [comments, setComments] = useState('');
    const [uploadedFiles, setUploadedFiles] = useState([]);
    const fileInputRef = useRef(null);

    if (!isOpen) return null;

    const handleOverlayClick = (e) => {
        // Close modal when clicking on the overlay (outside the modal content)
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    const handlePopupClick = (e) => {
        e.stopPropagation();
    };

    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
        };
    }, [isOpen, onClose]);

    const handleFileUpload = (event) => {
        const files = Array.from(event.target.files);
        const newFiles = files.map(file => ({
            id: Date.now() + Math.random(),
            name: file.name,
            size: file.size,
            type: file.type
        }));
        setUploadedFiles(prev => [...prev, ...newFiles]);
    };

    const removeFile = (fileId) => {
        setUploadedFiles(prev => prev.filter(file => file.id !== fileId));
    };

    const handleAutoGrade = () => {
        // Auto grade functionality - placeholder for now
        console.log('Auto grade clicked');
    };

    const handlePublish = () => {
        // Publish functionality
        console.log('Publishing review with score:', score, 'and comments:', comments);
        onClose();
    };

    return (
        <div className="review-modal-overlay" onClick={(e) => { console.log('ReviewModal overlay clicked'); onClose(); }}>
            <div className="review-modal" onClick={handlePopupClick} style={{ pointerEvents: 'auto' }}>
                <div className="review-header" onClick={(e) => e.stopPropagation()}>
                    <h2>Review Score</h2>
                    <button 
                        className="review-close-button" 
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onClose();
                        }}
                        title="Close"
                    >
                        ×
                    </button>
                </div>

                <div className="review-content" onClick={(e) => e.stopPropagation()}>
                    <div className="score-section">
                        <h3>All Grade</h3>
                        <div className="score-slider" onClick={(e) => e.stopPropagation()}>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value={score}
                                onChange={(e) => setScore(e.target.value)}
                                className="slider"
                                onClick={(e) => e.stopPropagation()}
                            />
                            <div className="score-labels" onClick={(e) => e.stopPropagation()}>
                                <span>10</span>
                                <span>25</span>
                                <span>50</span>
                                <span>75</span>
                                <span>100</span>
                            </div>
                        </div>
                        <div className="score-input" onClick={(e) => e.stopPropagation()}>
                            <input
                                type="number"
                                value={score}
                                onChange={(e) => setScore(e.target.value)}
                                min="0"
                                max="100"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    console.log('Score input clicked!');
                                }}
                                style={{
                                    cursor: 'text',
                                    pointerEvents: 'auto',
                                    position: 'relative',
                                    zIndex: 10
                                }}
                            />
                            <button className="auto-grade" onClick={(e) => { e.stopPropagation(); handleAutoGrade(); }}>Auto Grade</button>
                        </div>
                    </div>

                    <div className="comments-section" onClick={(e) => e.stopPropagation()}>
                        <h3>Comments</h3>
                        <div className="comments-container" onClick={(e) => e.stopPropagation()}>
                            <textarea
                                value={comments}
                                onChange={(e) => setComments(e.target.value)}
                                placeholder="Add your comments here..."
                                onClick={(e) => {
                                    e.stopPropagation();
                                    console.log('Comments textarea clicked!');
                                }}
                                style={{
                                    cursor: 'text',
                                    pointerEvents: 'auto',
                                    position: 'relative',
                                    zIndex: 10
                                }}
                            />
                            <div className="ai-comments" onClick={(e) => e.stopPropagation()}>
                                <img src="/icons/grading/ai_comments.png" alt="AI" />
                                <button className="ai-comments-button" onClick={(e) => e.stopPropagation()}>AI Comments</button>
                            </div>
                        </div>
                    </div>

                    <div className="upload-section" onClick={(e) => e.stopPropagation()}>
                        <h3>Upload files</h3>
                        <div className="upload-info" onClick={(e) => e.stopPropagation()}>Max file size is 500kb. Supported file types are .jpg and .png</div>
                        <div className="upload-box" onClick={(e) => e.stopPropagation()}>
                            <input
                                type="file"
                                ref={fileInputRef}
                                multiple
                                accept=".jpg,.png,.pdf,.doc,.docx"
                                style={{ display: 'none' }}
                                onChange={handleFileUpload}
                            />
                            <div className="upload-area" onClick={(e) => { e.stopPropagation(); fileInputRef.current.click(); }}>
                                <img src="/icons/grading/upload.png" alt="Upload" />
                                <p>Drag and drop files here or <span className="choose-link">choose</span> file to upload</p>
                            </div>

                            {uploadedFiles.length > 0 && (
                                <div className="uploaded-files" onClick={(e) => e.stopPropagation()}>
                                    {uploadedFiles.map(file => (
                                        <div key={file.id} className="file-item" onClick={(e) => e.stopPropagation()}>
                                            <span>{file.name}</span>
                                            <button onClick={(e) => { e.stopPropagation(); removeFile(file.id); }}>×</button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="review-footer" onClick={(e) => e.stopPropagation()}>
                    <button className="cancel" onClick={(e) => { e.stopPropagation(); onClose(); }}>Cancel</button>
                    <button className="publish" onClick={(e) => { e.stopPropagation(); handlePublish(); }}>Publish</button>
                </div>
            </div>
        </div>
    );
};



const CommentDropdown = ({ onClose }) => {
    const [comment, setComment] = useState('');

    const handleSubmit = () => {
        if (comment.trim()) {
            console.log('Adding comment:', comment);
            // save comment to backend here using API call
            setComment('');
            onClose();
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    };

    return (
        <div className="comment-dropdown-content">
            <div className="comment-header">
                <h3>Add a comment</h3>
            </div>
            <div className="comment-body">
                <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Add a comment..."
                    className="comment-input"
                    autoFocus
                />
                <div className="comment-actions">
                    <button
                        className="submit-comment-btn"
                        onClick={handleSubmit}
                        disabled={!comment.trim()}
                    >
                        Submit
                    </button>
                </div>
            </div>
        </div>
    );
};

const ScoringDropdown = ({ onClose }) => {
    const [score, setScore] = useState(80);

    const handleScoreChange = (newScore) => {
        setScore(Math.max(0, Math.min(100, newScore)));
    };

    const handleSliderChange = (e) => {
        setScore(parseInt(e.target.value));
    };

    return (
        <div className="scoring-dropdown-content">
            <div className="scoring-header">
                <h3>Score</h3>
            </div>
            <div className="scoring-body">
                <div className="grade-slider-container">
                    <label>All Grade</label>
                    <div className="slider-container">
                        <input
                            type="range"
                            min="0"
                            max="100"
                            value={score}
                            onChange={handleSliderChange}
                            className="grade-slider"
                        />
                        <div className="slider-markers">
                            <span>10</span>
                            <span>25</span>
                            <span>50</span>
                            <span>75</span>
                            <span>100</span>
                        </div>
                    </div>
                </div>
                <div className="grade-input-container">
                    <button
                        className="grade-btn minus-btn"
                        onClick={() => handleScoreChange(score - 1)}
                    >
                        -
                    </button>
                    <input
                        type="number"
                        value={score}
                        onChange={(e) => handleScoreChange(parseInt(e.target.value) || 0)}
                        className="grade-input"
                        min="0"
                        max="100"
                    />
                    <button
                        className="grade-btn plus-btn"
                        onClick={() => handleScoreChange(score + 1)}
                    >
                        +
                    </button>
                    <button className="auto-grade-btn">
                        Auto Grade
                    </button>
                </div>
            </div>
        </div>
    );
};

const ScoringBar = ({ isOpen, onClose, onAskAI, isAskAIOpen, isScoringDropdownOpen, setIsScoringDropdownOpen, isCommentDropdownOpen, setIsCommentDropdownOpen }) => {
    const [message, setMessage] = useState('');

    const handleSend = () => {
        if (message.trim()) {
            console.log('Sending message:', message);
            setMessage('');
            onClose();
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (isOpen && !event.target.closest('.scoring-dropdown') && !event.target.closest('.scoring-button')) {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen, onClose]);

    console.log('ScoringBar render - isOpen:', isOpen);

    if (!isOpen) return null;

    return (
        <div className="scoring-dropdown">
            <div className="scoring-dropdown-content">
                <div className="scoring-item" onClick={onAskAI}>
                    <img src="/icons/ai-helper.png" alt="Ask AI" />
                    <span>Ask AI</span>
                </div>
                <img src="/icons/grading/horizontal_line.png" alt="divider" className="scoring-divider" />
                <div className="scoring-item" onClick={() => setIsScoringDropdownOpen(true)}>
                    <img src="/icons/grading/footer4.png" alt="Scoring" />
                    <span>Scoring</span>
                </div>
                <img src="/icons/grading/horizontal_line.png" alt="divider" className="scoring-divider" />
                <div className="scoring-item" onClick={() => setIsCommentDropdownOpen(true)}>
                    <img src="/icons/grading/footer3.png" alt="Comments" />
                    <span>Comments</span>
                </div>
                <img src="/icons/grading/horizontal_line.png" alt="divider" className="scoring-divider" />
                <div className="scoring-item">
                    <img src="/icons/grading/more_vertical.png" alt="More" />
                    <span> </span>
                </div>
            </div>
            {isAskAIOpen && (
                <div className="ask-ai-dropdown">
                    <div className="ask-ai-input-container">
                        <textarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Ask anything..."
                            className="ask-ai-input"
                            autoFocus
                        />
                        <div className="ask-ai-actions">
                            <img src="/icons/grading/like.png" alt="Like" className="action-icon" />
                            <img src="/icons/grading/dislike.png" alt="Dislike" className="action-icon" />
                            <button
                                className="send-button"
                                onClick={handleSend}
                                disabled={!message.trim()}
                            >
                                Send
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {isScoringDropdownOpen && (
                <ScoringDropdown
                    onClose={() => setIsScoringDropdownOpen(false)}
                />
            )}
            {isCommentDropdownOpen && (
                <CommentDropdown
                    onClose={() => setIsCommentDropdownOpen(false)}
                />
            )}
        </div>
    );
};

const Grading = () => {
    const [isCorrected, setIsCorrected] = useState(true);
    const [activeStudent, setActiveStudent] = useState(0);
    const [isGradingPopupOpen, setIsGradingPopupOpen] = useState(false);
    const [courseMenuOpen, setCourseMenuOpen] = useState(false);
    const [currentCourse, setCurrentCourse] = useState(courseOptions[0]);
    const courseBtnRef = useRef(null);
    const fileBtnRef = useRef(null);
    const [fileMenuOpen, setFileMenuOpen] = useState(false);
    const [currentFileType, setCurrentFileType] = useState(fileOptions[0]);
    const [isChatModalOpen, setIsChatModalOpen] = useState(false);
    const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
    const [isScoringBarOpen, setIsScoringBarOpen] = useState(false);
    const [isAskAIDropdownOpen, setIsAskAIDropdownOpen] = useState(false);
    const [isScoringDropdownOpen, setIsScoringDropdownOpen] = useState(false);
    const [isCommentDropdownOpen, setIsCommentDropdownOpen] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [assignmentData, setAssignmentData] = useState([]);
    const [notifyOpen, setNotifyOpen] = useState(false);
    const [downloadOpen, setDownloadOpen] = useState(false);
    //const moreBtnRef = useRef(null);
    const { user } = useAuth();
    const VITE_API_DOMAIN_NAME = import.meta.env.VITE_API_DOMAIN_NAME;

    // Function to fetch assignment data from API
    const fetchAssignmentData = async () => {
        try {
            // Fetch assignment data from API. Need to update the course id
            const response = await axios.get(`${VITE_API_DOMAIN_NAME}/assignment/selectByCourseId/1`, {
                headers: {
                    'token': user.accessToken,
                    'X-Timezone': 'America/New_York'
                }
            });
            // console.log('Full response:', response.data);

            // Extract assignments from the nested structure
            let allAssignments = [];
            if (response.data.data && Array.isArray(response.data.data)) {
                // Flatten the assignments from all course content sections
                allAssignments = response.data.data.flatMap(courseContent =>
                    courseContent.assignments || []
                );
            } else {
                console.error('Unexpected response structure:', response.data);
                return [];
            }

            console.log('All assignments:', allAssignments);

            // Extract only id, description, and title from the assignments
            const filteredData = allAssignments.map(assignment => ({
                id: assignment.id,
                description: assignment.description,
                title: assignment.title
            }));

            // console.log('Filtered data:', filteredData);

            // Fetch submission records for each assignment
            const assignmentsWithSubmissions = await Promise.all(
                filteredData.map(async (assignment) => {
                    try {
                        const submissionResponse = await axios.get(
                            `${VITE_API_DOMAIN_NAME}/assignmentSubmission/selectAll?assignmentId=${assignment.id}`,
                            {
                                headers: {
                                    'token': user.accessToken,
                                    'X-Timezone': 'America/New_York'
                                }
                            }
                        );
                        // console.log(`Submissions for assignment ${assignment.id}:`, submissionResponse.data);

                        // Check if submission response has the expected structure
                        let submissionsArray = [];
                        if (submissionResponse.data && submissionResponse.data.data && Array.isArray(submissionResponse.data.data)) {
                            submissionsArray = submissionResponse.data.data;
                        } else if (Array.isArray(submissionResponse.data)) {
                            submissionsArray = submissionResponse.data;
                        } else {
                            console.log(`No submissions or unexpected structure for assignment ${assignment.id}:`, submissionResponse.data);
                            submissionsArray = [];
                        }

                        // Fetch student information for each submission
                        const submissionsWithStudentInfo = await Promise.all(
                            submissionsArray.map(async (submission) => {
                                try {
                                    const studentResponse = await axios.get(
                                        `https://xlearnedu.com:8080/api/user/selectById/${submission.studentId}`,
                                        {
                                            headers: {
                                                'token': user.accessToken,
                                                'X-Timezone': 'America/New_York'
                                            }
                                        }
                                    );
                                    return {
                                        ...submission,
                                        studentName: studentResponse.data.data.name,
                                        studentEmail: studentResponse.data.data.email
                                    };
                                } catch (studentError) {
                                    console.error(`Error fetching student info for studentId ${submission.studentId}:`, studentError);
                                    return {
                                        ...submission,
                                        studentName: 'Unknown',
                                        studentEmail: 'Unknown'
                                    };
                                }
                            })
                        );

                        return {
                            ...assignment,
                            submissions: submissionsWithStudentInfo
                        };
                    } catch (submissionError) {
                        console.error(`Error fetching submissions for assignment ${assignment.id}:`, submissionError);
                        return {
                            ...assignment,
                            submissions: []
                        };
                    }
                })
            );

            setAssignmentData(assignmentsWithSubmissions);
            console.log('Filtered data with submissions:', assignmentsWithSubmissions);
            return assignmentsWithSubmissions;
        } catch (error) {
            console.error('Error fetching assignment data:', error);
            return [];
        }
    };

    // Fetch data when component mounts
    useEffect(() => {
        fetchAssignmentData();
    }, []);

    // Original static data - commented out
    // const GradingStudentList = [
    //     {
    //         id: 1,
    //         student_profile: "/icons/grading/avatar_base.png",
    //         student_name: "Mia Watson",
    //         student_email: "mia@mercure.studio",
    //         isSubmitted: true,
    //         isCorrected: true
    //     },
    //     {
    //         id: 2,
    //         student_profile: "/icons/grading/avatar_base.png",
    //         student_name: "Mia Watson",
    //         student_email: "mia@mercure.studio",
    //         isSubmitted: false,
    //         isCorrected: true
    //     },
    //     {
    //         id: 3,
    //         student_profile: "/icons/grading/avatar_base.png",
    //         student_name: "Mia Watson",
    //         student_email: "mia@mercure.studio",
    //         isSubmitted: true,
    //         isCorrected: true
    //     },
    //     {
    //         id: 4,
    //         student_profile: "/icons/grading/avatar_base.png",
    //         student_name: "Mia Watson",
    //         student_email: "mia@mercure.studio",
    //         isSubmitted: true,
    //         isCorrected: true
    //     },
    //     {
    //         id: 5,
    //         student_profile: "/icons/grading/avatar_base.png",
    //         student_name: "Mia Watson",
    //         student_email: "mia@mercure.studio",
    //         isSubmitted: false,
    //         isCorrected: false
    //     },
    //     {
    //         id: 6,
    //         student_profile: "/icons/grading/avatar_base.png",
    //         student_name: "Mia Watson",
    //         student_email: "mia@mercure.studio",
    //         isSubmitted: true,
    //         isCorrected: false
    //     },
    //     {
    //         id: 7,
    //         student_profile: "/icons/grading/avatar_base.png",
    //         student_name: "Mia Watson",
    //         student_email: "mia@mercure.studio",
    //         isSubmitted: true,
    //         isCorrected: false
    //     },
    //     {
    //         id: 8,
    //         student_profile: "/icons/grading/avatar_base.png",
    //         student_name: "Mia Watson",
    //         student_email: "mia@mercure.studio",
    //         isSubmitted: false,
    //         isCorrected: false
    //     }
    // ]

    // Generate GradingStudentList from API data
    const GradingStudentList = assignmentData.flatMap(assignment =>
        assignment.submissions.map(submission => ({
            id: submission.id || submission.submissionId,
            student_profile: "/icons/grading/avatar_base.png",
            student_name: submission.studentName,
            student_email: submission.studentEmail,
            isSubmitted: true, // If there's a submission, it's submitted
            isCorrected: submission.grade !== null && submission.grade !== undefined && submission.grade !== '',
            // dummy placeholders
            submitTime: "May 15 · 19:00", // replace with api
            score: "0/60", // replace with api
        }))
    );


    return (
        <div className="grading-container">
            <div className="grading-main-content">
                <div className="grading-content">
                    <div className="grading-header">
                        <div
                            ref={courseBtnRef}
                            className="course-title"
                            onClick={() => setCourseMenuOpen((v) => !v)}
                        >
                            <h1>[{currentCourse.code}]{currentCourse.name}</h1>
                            <img
                                className="courses-dropdown-icon"
                                src="/icons/grading/arrow-down.png"
                                alt="courses"
                            />
                            <CourseMenu
                                anchorRef={courseBtnRef}
                                visible={courseMenuOpen}
                                onSelect={(c) => setCurrentCourse(c)}
                                close={() => setCourseMenuOpen(false)}
                            />
                        </div>
                        <div className="spacer" />
                        <div className="roster-header-search">
                            <img src="/icons/roster/search.png" alt="search" />
                            <input type="text" placeholder="Search" />
                        </div>
                    </div>
                    <div className="grading-body">
                        <div className="grading-body-list">
                            <div className="grading-body-list-header">
                                <div
                                    ref={fileBtnRef}
                                    className="file-title"
                                    onClick={() => setFileMenuOpen(v => !v)}
                                >
                                    <h1>{currentFileType.label}</h1>
                                    <img src="/icons/roster/arrow-down.png" alt="arrow" />

                                    <FileMenu
                                        anchorRef={fileBtnRef}
                                        visible={fileMenuOpen}
                                        onSelect={f => setCurrentFileType(f)}
                                        close={() => setFileMenuOpen(false)}
                                    />
                                </div>
                                <div className="spacer" />
                                <div className="corrected-box">
                                    <p
                                        className={!isCorrected ? "active" : ""}
                                        onClick={() => { setIsCorrected(false); setActiveStudent(0) }}
                                    >
                                        Ungraded
                                    </p>
                                    <p
                                        className={isCorrected ? "active" : ""}
                                        onClick={() => { setIsCorrected(true); setActiveStudent(0) }}
                                    >
                                        Graded
                                    </p>
                                </div>
                            </div>
                            <div className="horizontal-divider"></div>
                            {/* <div className="homework-header">
                                <h1>Homework</h1>
                                {isCorrected ? <p>Graded</p> : <p style={{ backgroundColor: "#ED8936" }}>Ungraded</p>}
                                <div className="spacer" />
                                <div style={{ position: "relative" }}>
                                    <img
                                        ref={moreBtnRef}
                                        className="cursor-pointer"
                                        src="/icons/roster/more.png"
                                        alt="more"
                                        onClick={() => setMenuOpen((v) => !v)}
                                    />
                                    {menuOpen && (
                                        <MoreMenu
                                            anchorRef={moreBtnRef}
                                            close={() => setMenuOpen(false)}
                                            onBatchDownload={() => 
                                            onBatchRating={() => 
                                        />
                                    )}
                                </div> 
                            </div>*/}
                            <div className="grading-body-list-items">
                                {GradingStudentList.filter((studentItem) => studentItem.isCorrected === isCorrected).map((studentItem, index) => (
                                    <div className={`grading-body-list-item ${activeStudent === index ? "active" : ""}`} key={index} onClick={() => setActiveStudent(index)}>
                                        <div className="grading-body-list-item-header">
                                            <img className="profile" src={studentItem.student_profile} alt="profile" />
                                            <div className="profile-info">
                                                <h1>{studentItem.student_name}</h1>
                                                <p style={{ textAlign: 'left' }}>{studentItem.student_email}</p>
                                            </div>
                                            <div className="spacer"></div>
                                            <p style={{ backgroundColor: studentItem.isSubmitted ? "#48BB78" : "#F56565" }}>{studentItem.isSubmitted ? "Submitted" : "Not Submitted"}</p>
                                        </div>
                                        <div className="grading-body-list-item-meta">
                                            <span>Submit time: {studentItem.submitTime}</span>
                                            <span className="meta-spacer" />
                                            <span>Score: {studentItem.score}</span>
                                        </div>

                                    </div>
                                ))
                                }
                            </div>

                        </div>
                        <div className="grading-body-content">
                            <div className="grading-body-content-header">
                                {GradingStudentList.length > 0 && GradingStudentList[activeStudent] ? (
                                    <>
                                        <img className="profile-image" src={GradingStudentList[activeStudent].student_profile} alt="profile" />
                                        <div className="profile-info">
                                            <h1>{GradingStudentList[activeStudent].student_name}</h1>
                                            <p style={{ textAlign: 'left' }}>{GradingStudentList[activeStudent].student_email}</p>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <img className="profile-image" src="/icons/grading/avatar_base.png" alt="profile" />
                                        <div className="profile-info">
                                            <h1>Loading...</h1>
                                            <p style={{ textAlign: 'left' }}>Loading student data...</p>
                                        </div>
                                    </>
                                )}
                                <div className="task-tab">
                                    <h1>Task</h1>
                                    <p>Homework</p>
                                </div>
                                <div className="task-tab">
                                    <h1>Submission time</h1>
                                    <p>2025/03/19 23:59</p>
                                </div>
                                <div className="spacer"></div>
                                <div className="action-box">
                                    <div className="chat-icon-container">
                                        <img
                                            className="cursor-pointer chat-icon"
                                            src="/icons/message-square.png"
                                            alt="Chat"
                                            onClick={() => setIsChatModalOpen(true)}
                                            title="Chat"
                                        />
                                        <div className="chat-tooltip">Chat</div>
                                    </div>
                                    <div className="review-icon-container">
                                        <img
                                            className="cursor-pointer review-icon"
                                            src="/icons/clipboard-export.png"
                                            alt="Review"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                console.log('Review button clicked!');
                                                setIsReviewModalOpen(true);
                                            }}
                                            title="Review"
                                        />
                                        <div className="review-tooltip">Review</div>
                                    </div>
                                </div>
                            </div>
                            <div className="horizontal-divider"></div>
                            <div className="grading-student-submission-content">

                                <div className="title-with-scoring-header">
                                    <h1 className="title-with-scoring-header-title">What is Programming?</h1>
                                    <div className="spacer"></div>
                                    <div className="scoring-button-container">
                                        <div className="scoring-button" onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            console.log('Scoring button clicked!');
                                            setIsScoringBarOpen(true);
                                        }}>
                                            <img src="/icons/grading/ai_comments.png" alt="Scoring" />
                                            <span>Scoring</span>
                                        </div>
                                        <ScoringBar
                                            isOpen={isScoringBarOpen}
                                            onClose={() => {
                                                setIsScoringBarOpen(false);
                                                setIsAskAIDropdownOpen(false);
                                                setIsScoringDropdownOpen(false);
                                                setIsCommentDropdownOpen(false);
                                            }}
                                            onAskAI={() => setIsAskAIDropdownOpen(true)}
                                            isAskAIOpen={isAskAIDropdownOpen}
                                            isScoringDropdownOpen={isScoringDropdownOpen}
                                            setIsScoringDropdownOpen={setIsScoringDropdownOpen}
                                            isCommentDropdownOpen={isCommentDropdownOpen}
                                            setIsCommentDropdownOpen={setIsCommentDropdownOpen}
                                        />
                                    </div>
                                </div>
                                <p>
                                    In this course, we'll be teaching the concepts of the JavaScript programming language and the cool functions you can use with it in the ProcessingJS library. Before you dig in, here's a brief tour of how we teach programming here on Khan Academy, and how we think you can learn the most.
                                    Normally, we teach on Khan Academy using videos, but here in programming land, we teach with something we call "talk-throughs". A talk-through is like a video, but it's actually interactive- you can pause at any time if you want to play with the code yourself, and you can spin-off if you want to make your own version of what we made. Here's an animated GIF of a talk-through (there will be sound in the actual talk-throughs!):
                                </p>
                                <div className="image-box">
                                    <img src="/icons/grading/submission-image.png" alt="submission-image" />
                                </div>
                                <div className="comments-section">
                                    <h3>Comments</h3>
                                    <div className="comments-list">
                                        <div className="comment-item">
                                            <div className="comment-header">
                                                <span className="comment-author">Instructor</span>
                                                <span className="comment-date">2025-01-15 14:30</span>
                                            </div>
                                            <div className="comment-content">
                                                <p>Great work on the programming concepts! Your understanding of JavaScript fundamentals is solid. Consider exploring more advanced topics like closures and promises.</p>
                                            </div>
                                        </div>
                                        <div className="comment-item">
                                            <div className="comment-header">
                                                <span className="comment-author">AI Assistant</span>
                                                <span className="comment-date">2025-01-15 14:25</span>
                                            </div>
                                            <div className="comment-content">
                                                <p>Your code demonstrates good problem-solving skills. The logic is clear and well-structured. Keep practicing with different algorithms to improve your efficiency.</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="spacer" />
                            <div className="next-page-area">
                                <p>Next Page</p>
                                <img src="/icons/grading/arrow-right.png" alt="arrow-right" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="grading-footer-container">
                <div className="grading-footer">
                    <div className="footer-item" onClick={() => setNotifyOpen(true)}>
                        <img className="footer-icon" src="/icons/grading/footer1.png" alt="notify" />
                        <span>Notify</span>
                    </div>

                    <div className="footer-item" onClick={() => setIsReviewModalOpen(true)}>
                        <img className="footer-icon" src="/icons/grading/footer4.png" alt="scoring" />
                        <span>Scoring</span>
                    </div>
                    <div className="footer-item" onClick={() => setDownloadOpen(true)}>
                        <img className="footer-icon" src="/icons/grading/footer2.png" alt="download" />
                        <span>Download</span>
                    </div>
                    <div className="footer-item">
                        <img className="footer-icon" src="/icons/grading/footer3.png" alt="comment" />
                        <span>Review</span>
                    </div>
                    <img src="/icons/grading/horizontal_line.png" alt="divider" />
                    <div className="grading-footer-actions" onClick={() => setIsGradingPopupOpen(true)}>
                        <img src="/icons/ai-helper-white.png" alt="ai-course" />
                        <p>Ai Course</p>
                    </div>
                    <GradingPopup
                        isOpen={isGradingPopupOpen}
                        onClose={() => setIsGradingPopupOpen(false)}
                    />
                    <NotifyPopup
                        isOpen={notifyOpen}
                        onClose={() => setNotifyOpen(false)}
                        onSend={(payload) => console.log("SEND:", payload)}
                        onSaveDraft={(payload) => console.log("DRAFT:", payload)}
                    />
                    <DownloadPopup
                        isOpen={downloadOpen}
                        onClose={() => setDownloadOpen(false)}
                        items={GradingStudentList}
                    />
                    <ChatModal
                        isOpen={isChatModalOpen}
                        onClose={() => setIsChatModalOpen(false)}
                        studentName={GradingStudentList.length > 0 && GradingStudentList[activeStudent] ? GradingStudentList[activeStudent].student_name : "Student"}
                        studentEmail={GradingStudentList.length > 0 && GradingStudentList[activeStudent] ? GradingStudentList[activeStudent].student_email : "student@example.com"}
                    />
                    {isReviewModalOpen && (
                        <ReviewModal
                            isOpen={isReviewModalOpen}
                            onClose={() => {
                                console.log('Closing review modal');
                                setIsReviewModalOpen(false);
                            }}
                            studentName={GradingStudentList.length > 0 && GradingStudentList[activeStudent] ? GradingStudentList[activeStudent].student_name : "Student"}
                            studentEmail={GradingStudentList.length > 0 && GradingStudentList[activeStudent] ? GradingStudentList[activeStudent].student_email : "student@example.com"}
                        />
                    )}
                </div>
            </div>
        </div>
    )
}

export default Grading;
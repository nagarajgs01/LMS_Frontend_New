import React, { useState, useRef, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from 'react-router-dom';
import "./Grading.scss";
import "./GradingPopup.scss";
import CircularProgress from "../sections/grading/CircularProgress";
import axios from "axios";
import { useAuth } from '../contexts/AuthContext.js';
import { Tooltip } from '@mui/material';
import { createPortal } from "react-dom";
import * as pdfjsLib from 'pdfjs-dist';

// Configure PDF.js worker - use local worker file to avoid CORS issues
pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';
const VITE_API_DOMAIN_NAME = import.meta.env.VITE_API_DOMAIN_NAME;

// PDFViewer component using PDF.js
const PDFViewer = ({ pdfData, style }) => {
    const [pages, setPages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const canvasRefs = useRef([]);
    const renderTasksRef = useRef([]);

    useEffect(() => {
        if (!pdfData || (!pdfData.blobUrl && !pdfData.dataUrl)) {
            setError('No PDF data available');
            setLoading(false);
            return;
        }

        const loadPDF = async () => {
            try {
                setLoading(true);
                setError(null);

                // Use blob URL if available, otherwise data URL
                const pdfUrl = pdfData.blobUrl || pdfData.dataUrl;

                const loadingTask = pdfjsLib.getDocument(pdfUrl);
                const pdf = await loadingTask.promise;
                
                const pagePromises = [];
                for (let i = 1; i <= pdf.numPages; i++) {
                    pagePromises.push(pdf.getPage(i));
                }
                
                const pdfPages = await Promise.all(pagePromises);
                setPages(pdfPages);
                setLoading(false);
            } catch (err) {
                console.error('Error loading PDF with PDF.js:', err);
                setError(`Failed to load PDF: ${err.message}`);
                setLoading(false);
            }
        };

        loadPDF();
    }, [pdfData]);

    useEffect(() => {
        // Cancel any previous render tasks
        renderTasksRef.current.forEach(task => {
            if (task && task.cancel) {
                task.cancel();
            }
        });
        renderTasksRef.current = [];

        if (pages.length > 0) {
            pages.forEach((page, index) => {
                const canvas = canvasRefs.current[index];
                if (canvas) {
                    // Clear the canvas before rendering
                    const context = canvas.getContext('2d');
                    context.clearRect(0, 0, canvas.width, canvas.height);
                    
                    const viewport = page.getViewport({ scale: 1.5 });
                    
                    canvas.height = viewport.height;
                    canvas.width = viewport.width;
                    
                    const renderContext = {
                        canvasContext: context,
                        viewport: viewport
                    };
                    
                    // Store the render task for potential cancellation
                    const renderTask = page.render(renderContext);
                    renderTasksRef.current[index] = renderTask;
                    
                    renderTask.promise.catch((err) => {
                        // Only log error if it's not a cancellation
                        if (err.name !== 'RenderingCancelledException') {
                            console.error(`Error rendering page ${index + 1}:`, err);
                        }
                    });
                }
            });
        }

        // Cleanup function to cancel renders when component unmounts or re-renders
        return () => {
            renderTasksRef.current.forEach(task => {
                if (task && task.cancel) {
                    task.cancel();
                }
            });
        };
    }, [pages]);

    if (loading) {
        return (
            <div style={{ ...style, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '16px', marginBottom: '10px' }}>Loading PDF...</div>
                    <div style={{ fontSize: '12px', color: '#666' }}>Using PDF.js renderer</div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div style={{ ...style, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ textAlign: 'center', color: '#d32f2f' }}>
                    <div style={{ fontSize: '16px', marginBottom: '10px' }}>PDF Loading Error</div>
                    <div style={{ fontSize: '12px', marginBottom: '15px' }}>{error}</div>
                    <button 
                        onClick={() => window.open(pdfData.blobUrl || pdfData.dataUrl, '_blank')}
                        style={{
                            padding: '8px 16px',
                            backgroundColor: '#007bff',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '12px'
                        }}
                    >
                        Open in New Tab
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div style={style}>
            {pages.map((page, index) => (
                <div key={index} style={{ marginBottom: '10px', textAlign: 'center' }}>
                    <canvas 
                        ref={el => canvasRefs.current[index] = el}
                        style={{ 
                            maxWidth: '100%', 
                            height: 'auto',
                            border: '1px solid #ddd',
                            borderRadius: '4px'
                        }}
                    />
                </div>
            ))}
        </div>
    );
};

    // Submit score for an assignment submission
const submitScore = async (submissionId, score, comments = '', user, refreshCallback = null) => {
    try {
        // Validate required submissionId
        if (!submissionId) {
            throw new Error('Submission ID is required');
        }
        
        // Build request body with only non-empty fields
        const requestBody = {
            id: submissionId
        };
        
        // Only include score if it's not empty and is a valid number
        if (score !== '' && score !== null && score !== undefined && !isNaN(score)) {
            const gradeValue = parseInt(score, 10);
            if (!isNaN(gradeValue)) {
                requestBody.grade = gradeValue;
            }
        }
        
        // Only include comments if it's not empty
        if (comments && comments.trim() !== '') {
            requestBody.comment = comments.trim();
        }
        
        const response = await axios.put(
            `${VITE_API_DOMAIN_NAME}/assignmentSubmission/update`,
            requestBody,
            {
                headers: {
                    token: user.accessToken,
                    'X-Timezone': 'America/New_York',
                }
            }
        );
        
        console.log('API Response:', response.data);
        console.log('Response status:', response.status);
        
        // Check if response is successful (status 200-299)
        if (response.status >= 200 && response.status < 300) {
            // Some APIs return success: true, others just return data
            if (response.data.success === true || response.data.success === undefined) {
                // Call refresh callback to update assignment data
                if (refreshCallback && typeof refreshCallback === 'function') {
                    try {
                        await refreshCallback();
                    } catch (refreshError) {
                        console.error('Error refreshing assignment data:', refreshError);
                        // Don't fail the whole operation if refresh fails
                    }
                }
                
                return {
                    success: true,
                    message: 'Score submitted successfully',
                    data: response.data.data || response.data
                };
            } else {
                throw new Error(response.data.message || 'API returned success: false');
            }
        } else {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
    } catch (error) {
        console.error(`Error submitting score for submission ${submissionId}:`, error);
        return {
            success: false,
            message: error.response?.data?.message || error.message || 'Failed to submit score',
            error: error
        };
    }
};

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

    };
    const clearPressed = () => setPressedId(null);

    const onBatchDownload = () => {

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


function CourseMenu({ anchorRef, visible, onSelect, close, courseOptions = [] }) {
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
        <ul 
            ref={menuRef} 
            className="dropdown-menu course-dropdown" 
            role="menu"
            style={{
                maxHeight: '200px',
                overflowY: 'auto',
                overflowX: 'hidden',
                scrollbarWidth: 'thin',
                scrollbarColor: '#888 #f1f1f1'
            }}
        >
            {courseOptions.map((c, index) => (
                <li
                    key={c.id || `course-${index}`}
                    role="menuitem"
                    onClick={() => {
                        onSelect(c);
                        close();
                    }}
                >
                    {c.name}
                </li>
            ))}
        </ul>
    );
}

function FileMenu({ anchorRef, visible, onSelect, close, fileOptions = [] }) {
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

const GradingPopup = ({ isOpen, onClose, submissionId, refreshCallback }) => {
    const { user } = useAuth();
    const [score, setScore] = useState(80);
    const [comments, setComments] = useState('');

    if (!isOpen) return null;

    const handleOverlayClick = (e) => {
        if (e.target.className === 'grading-popup-overlay') {
            onClose();
        }
    };

    const handlePopupClick = (e) => {
        e.stopPropagation();
    };

    const handlePublish = async () => {
        if (!submissionId) {
            alert('No submission ID available');
            return;
        }

        try {
            const result = await submitScore(submissionId, score, comments, user, refreshCallback);
            
            if (result.success) {
                alert('Grade submitted successfully!');
                onClose();
            } else {
                alert(`Failed to submit grade: ${result.message}`);
            }
        } catch (error) {
            console.error('Error submitting grade:', error);
            alert('An error occurred while submitting the grade');
        }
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
                    <textarea 
                        placeholder="Add your comments here..."
                        value={comments}
                        onChange={(e) => setComments(e.target.value)}
                    ></textarea>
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

                                }
                            }}
                        />
                        <img src="/icons/grading/upload.png" alt="Upload" />
                        <p>Drag and drop files here or <span className="choose-link" onClick={() => document.getElementById('file-upload').click()}>choose</span> file to upload</p>
                    </div>
                </div>
                <div className="popup-footer">
                    <button className="cancel" onClick={onClose}>Cancel</button>
                    <button className="publish" onClick={handlePublish}>Publish</button>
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
        <div className="chat-modal-overlay" onClick={(e) => { onClose(); }}>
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
                                <p className="text-sm text-gray-500 mt-2">
                                    This is the beginning of your direct message with the student.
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

                                }}
                                onFocus={(e) => {

                                }}
                                placeholder=" Message General"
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

const ReviewModal = ({ isOpen, onClose, studentName, studentEmail, submissionId, refreshCallback }) => {
    const { user } = useAuth();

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

    };

    const handlePublish = async () => {
        if (!submissionId) {
            alert('No submission ID available');
            return;
        }

        try {
            const result = await submitScore(submissionId, score, comments, user, refreshCallback);
            
            if (result.success) {
                alert('Grade submitted successfully!');
                onClose();
            } else {
                alert(`Failed to submit grade: ${result.message}`);
            }
        } catch (error) {
            console.error('Error submitting grade:', error);
            alert('An error occurred while submitting the grade');
        }
    };

    return (
        <div className="review-modal-overlay" onClick={(e) => { onClose(); }}>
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



const CommentDropdown = ({ onClose, submissionId, user, refreshCallback }) => {
    const [comment, setComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async () => {
        if (comment.trim() && submissionId && user) {
            setIsSubmitting(true);
            try {
                // Call submitScore to update comments only (no score)
                const result = await submitScore(submissionId, '', comment.trim(), user, refreshCallback);
                
                if (result.success) {
                    alert('Comment submitted successfully!');
                    setComment('');
                    onClose();
                } else {
                    alert(`Failed to submit comment: ${result.message}`);
                }
            } catch (error) {
                console.error('Error submitting comment:', error);
                alert('Failed to submit comment. Please try again.');
            } finally {
                setIsSubmitting(false);
            }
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
                        disabled={!comment.trim() || isSubmitting}
                    >
                        {isSubmitting ? 'Submitting...' : 'Submit'}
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

const ScoringBar = ({ isOpen, onClose, onAskAI, isAskAIOpen, isScoringDropdownOpen, setIsScoringDropdownOpen, isCommentDropdownOpen, setIsCommentDropdownOpen, submissionId, user, refreshCallback }) => {
    const [message, setMessage] = useState('');

    const handleSend = () => {
        if (message.trim()) {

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
                    submissionId={submissionId}
                    user={user}
                    refreshCallback={refreshCallback}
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
    const [assignmentData, setAssignmentData] = useState([]);
    const [coursesData, setCoursesData] = useState([]);
    const [currentCourseIndex, setCurrentCourseIndex] = useState(0);
    const [submissionFiles, setSubmissionFiles] = useState([]);
    const [pdfUrl, setPdfUrl] = useState(null);
    const [notifyOpen, setNotifyOpen] = useState(false);
    const [downloadOpen, setDownloadOpen] = useState(false);
    //const moreBtnRef = useRef(null);
    const { user } = useAuth();

    // Submit score for an assignment submission
    const submitScore = async (submissionId, score, comments = '') => {
        try {
            const response = await axios.put(
                `${VITE_API_DOMAIN_NAME}/assignmentSubmission/update`,
                {
                    id: submissionId,
                    grade: score,
                    comment: comments
                },
                {
                    headers: {
                        token: user.accessToken,
                        'X-Timezone': 'America/New_York',
                    }
                }
            );
            
            if (response.data.success) {
                return {
                    success: true,
                    message: 'Score submitted successfully',
                    data: response.data.data
                };
            } else {
                throw new Error(response.data.message || 'Failed to submit score');
            }
        } catch (error) {
            console.error(`Error submitting score for submission ${submissionId}:`, error);
            return {
                success: false,
                message: error.response?.data?.message || error.message || 'Failed to submit score',
                error: error
            };
        }
    };

    // Function to fetch all courses from API
    const fetchAllCourses = async () => {
        try {
            const response = await axios.get(`${VITE_API_DOMAIN_NAME}/course/selectAll?teacherId=${user.id}`, {
                headers: {
                    'token': user.accessToken,
                    'X-Timezone': 'America/New_York'
                }
            });
            
            // Extract courses from the response
            let allCourses = [];
            if (response.data && response.data.data && Array.isArray(response.data.data)) {
                allCourses = response.data.data;
            } else if (Array.isArray(response.data)) {
                allCourses = response.data;
            } else {
                console.error('Unexpected courses response structure:', response.data);
                return [];
            }
            
            // Format courses for courseOptions
            const formattedCourses = allCourses.map(course => ({
                id: course.id,
                code: course.courseCode || `COURSE${course.id}`,
                name: course.name || `Course ${course.id}`
            }));
            return formattedCourses;
        } catch (error) {
            console.error('Error fetching courses:', error);
            return [];
        }
    };

    // Function to fetch assignment data from API for all courses
    const fetchAssignmentData = async (courses = []) => {
        try {
            // If no courses provided, use coursesData
            const coursesToFetch = courses.length > 0 ? courses : coursesData;
            
            if (coursesToFetch.length === 0) {

                return [];
            }
            
            // Fetch assignments for all courses
            const allAssignmentsPromises = coursesToFetch.map(async (course) => {
                try {
                    const response = await axios.get(`${VITE_API_DOMAIN_NAME}/assignment/selectByCourseId/${course.id}`, {
                        headers: {
                            'token': user.accessToken,
                            'X-Timezone': 'America/New_York'
                        }
                    });
                    
                    // Extract assignments from the nested structure for this course
                    let courseAssignments = [];
                    if (response.data.data && Array.isArray(response.data.data)) {
                        courseAssignments = response.data.data.flatMap(courseContent =>
                            courseContent.assignments || []
                        );
                    } else {
                        console.error(`Unexpected response structure for course ${course.id}:`, response.data);
                        return [];
                    }
                    
                    // Add course information to each assignment
                    return courseAssignments.map(assignment => ({
                        ...assignment,
                        courseId: course.id,
                        courseCode: course.code,
                        courseName: course.name
                    }));
                } catch (courseError) {
                    console.error(`Error fetching assignments for course ${course.id}:`, courseError);
                    return [];
                }
            });
            
            const allCourseAssignments = await Promise.all(allAssignmentsPromises);
            const allAssignments = allCourseAssignments.flat();



            // Extract only id, description, title, and course info from the assignments
            const filteredData = allAssignments.map(assignment => ({
                id: assignment.id,
                description: assignment.description,
                title: assignment.title,
                courseId: assignment.courseId,
                courseCode: assignment.courseCode,
                courseName: assignment.courseName
            }));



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


                        // Check if submission response has the expected structure
                        let submissionsArray = [];
                        if (submissionResponse.data && submissionResponse.data.data && Array.isArray(submissionResponse.data.data)) {
                            submissionsArray = submissionResponse.data.data;
                        } else if (Array.isArray(submissionResponse.data)) {
                            submissionsArray = submissionResponse.data;
                        } else {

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
            console.log(assignmentsWithSubmissions)
            setAssignmentData(assignmentsWithSubmissions);

            return assignmentsWithSubmissions;
        } catch (error) {
            console.error('Error fetching assignment data:', error);
            return [];
        }
    };

    // Fetch submission files for a specific submission
    const fetchSubmissionFiles = async (submissionId) => {
        try {
            const response = await axios.get(
                `${VITE_API_DOMAIN_NAME}/submissionFile/selectAll?id=${submissionId}`,
                {
                    headers: {
                        token: user.accessToken,
                        'X-Timezone': 'America/New_York'
                    }
                }
            );
            
            return response.data.data || [];
        } catch (error) {
            console.error(`Error fetching submission files for submission ${submissionId}:`, error);
            return [];
        }
    };

    // Convert base64 string back to PDF blob
    const base64ToPdfBlob = (base64String) => {
        try {
            // Remove data URL prefix if present
            const base64Data = base64String.replace(/^data:application\/pdf;base64,/, '');
            
            // Convert base64 to binary
            const binaryString = atob(base64Data);
            const bytes = new Uint8Array(binaryString.length);
            
            for (let i = 0; i < binaryString.length; i++) {
                bytes[i] = binaryString.charCodeAt(i);
            }
            
            // Create PDF blob
            const pdfBlob = new Blob([bytes], { type: 'application/pdf' });

            
            return pdfBlob;
        } catch (error) {
            console.error('Error converting base64 to PDF blob:', error);
            return null;
        }
    };

    // Fetch PDF content using fetch API and handle base64 directly
    const fetchPdfContent = async (filePath) => {
        if (!filePath) {
            return null;
        }
        
        try {
            const response = await fetch(
                `${VITE_API_DOMAIN_NAME}/common/readFile?filePath=${encodeURIComponent(filePath)}`,
                {
                    method: 'GET',
                    headers: {
                        'token': user.accessToken,
                        'X-Timezone': 'America/New_York'
                    }
                }
            );
        
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const contentType = response.headers.get('content-type');
            
            let base64Data;
            let actualContentType = 'application/pdf'; // default
            
            if (contentType && contentType.includes('application/json')) {
                const jsonData = await response.json();
                
                base64Data = jsonData.data || jsonData.content || jsonData;
                
                if (jsonData.contentType) {
                    actualContentType = jsonData.contentType;
                } else if (jsonData.type) {
                    actualContentType = jsonData.type;
                }
            } else {
                if (contentType && contentType.includes('image/')) {
                    actualContentType = contentType.split(';')[0];
                } else if (contentType && contentType.includes('application/pdf')) {
                    actualContentType = 'application/pdf';
                } else {
                    // Unknown content type, assume PDF
                }
                
                const arrayBuffer = await response.arrayBuffer();
                
                if (arrayBuffer.byteLength === 0) {
                    throw new Error('Empty file received');
                }
                
                // For PDFs, we'll store the arrayBuffer directly for blob creation
                // For images, convert to base64 as before
                if (actualContentType.startsWith('image/')) {
                    const bytes = new Uint8Array(arrayBuffer);
                    const blob = new Blob([bytes], { type: actualContentType });
                    base64Data = await new Promise((resolve, reject) => {
                        const reader = new FileReader();
                        reader.onload = () => {
                            const dataUrl = reader.result;
                            const base64Part = dataUrl.split(',')[1];
                            resolve(base64Part);
                        };
                        reader.onerror = reject;
                        reader.readAsDataURL(blob);
                    });
                } else {
                    // For PDFs, convert arrayBuffer to base64 for data URL fallback
                    const bytes = new Uint8Array(arrayBuffer);
                    let binaryString = '';
                    for (let i = 0; i < bytes.length; i++) {
                        binaryString += String.fromCharCode(bytes[i]);
                    }
                    base64Data = btoa(binaryString);
                    
                    // Store the arrayBuffer for proper blob creation
                    window.pdfArrayBuffer = arrayBuffer; // Temporary storage for blob creation
                }
            }
        
        // Validate actual file content to determine correct content type
        // Check if the base64 data is actually a PDF (starts with %PDF)
        let validatedContentType = actualContentType;
        try {
            const decodedStart = atob(base64Data.substring(0, 20));
            
            if (decodedStart.startsWith('%PDF')) {
                validatedContentType = 'application/pdf';
            } else if (decodedStart.startsWith('\x89PNG')) {
                validatedContentType = 'image/png';
            } else if (decodedStart.startsWith('\xFF\xD8\xFF')) {
                validatedContentType = 'image/jpeg';
            } else if (decodedStart.startsWith('GIF8')) {
                validatedContentType = 'image/gif';
            }
        } catch (error) {
            console.error('Error validating file content:', error);
        }
        
        // Create data URL with the validated content type
        const dataUrl = `data:${validatedContentType};base64,${base64Data}`;
        
        // Create blob with the validated content type
        let blob = null;
        let blobUrl = null;
        
        if (validatedContentType === 'application/pdf') {
            // Use the stored arrayBuffer for proper PDF blob creation
            if (window.pdfArrayBuffer) {
                blob = new Blob([window.pdfArrayBuffer], { type: 'application/pdf' });
                blobUrl = URL.createObjectURL(blob);
                // Clean up temporary storage
                delete window.pdfArrayBuffer;
            } else {
                // Fallback to base64 method if arrayBuffer not available
                blob = base64ToPdfBlob(base64Data);
                blobUrl = blob ? URL.createObjectURL(blob) : null;
            }
        } else {
            // For images, create blob directly from base64
            const binaryString = atob(base64Data);
            const bytes = new Uint8Array(binaryString.length);
            for (let i = 0; i < binaryString.length; i++) {
                bytes[i] = binaryString.charCodeAt(i);
            }
            blob = new Blob([bytes], { type: validatedContentType });
            blobUrl = URL.createObjectURL(blob);
        }
        
        return { 
            blobUrl, 
            dataUrl, 
            blob, 
            base64: base64Data,
            contentType: validatedContentType,  // Use validated content type
            isImage: validatedContentType.startsWith('image/'),
            isPdf: validatedContentType === 'application/pdf'
        };
        } catch (error) {
            console.error('Error fetching PDF content:', error);
            return null;
        }
    };
    
    // Download PDF file using the same approach
    const downloadPdfFile = async (filePath, fileName = null) => {
        if (!filePath) return;
        
        try {
            const response = await fetch(
                `${VITE_API_DOMAIN_NAME}/common/readFile?filePath=${encodeURIComponent(filePath)}`,
                {
                    method: 'GET',
                    headers: {
                        'token': user.accessToken,
                        'X-Timezone': 'America/New_York'
                    }
                }
            );
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = fileName || filePath.split('/').pop() || 'downloaded-file.pdf';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            console.log('File downloaded successfully:', fileName || filePath);
        } catch (error) {
            console.error('Error downloading PDF file:', error);
        }
    };

    // Fetch data when component mounts
    useEffect(() => {
        const loadData = async () => {
            const courses = await fetchAllCourses();
            setCoursesData(courses);
            
            // Set the first course as current if available
            if (courses.length > 0 && !currentCourse) {
                setCurrentCourse({ id: courses[0].id, name: courses[0].name });
                setCurrentCourseIndex(0);
            }
            
            // Fetch assignments for all courses
            await fetchAssignmentData(courses);
        };
        
        loadData();
    }, []);

    // Generate assignment options using course data (id, name) - ignoring code field
    const assignmentOptions = coursesData.map(course => ({
        id: course.id,
        code: course.code,
        name: course.name
    }));
    
    // Generate dynamic fileOptions based on assignments for the selected course
    const dynamicFileOptions = useMemo(() => {
        return assignmentData
            .filter(assignment => currentCourse ? assignment.courseId === currentCourse.id : false)
            .map(assignment => ({
                id: assignment.id,
                label: assignment.title || `Assignment ${assignment.id}`
            }));
    }, [assignmentData, currentCourse]);
    
    // Set the first assignment as current file type when dynamic file options change
    useEffect(() => {
        if (dynamicFileOptions.length > 0) {
            // Only update if there's no current file type, or if the current file type is not in the new options
            const currentFileInOptions = dynamicFileOptions.some(option => 
                currentFileType && option.id === currentFileType.id
            );
            
            if (!currentFileType || !currentFileInOptions) {
                setCurrentFileType(dynamicFileOptions[0]);
            }
        } else if (dynamicFileOptions.length === 0 && currentFileType && !fileOptions.some(f => f.id === currentFileType.id)) {
            // Fallback to static fileOptions if no assignments available and current type is not in static options
            setCurrentFileType(fileOptions[0]);
        }
    }, [dynamicFileOptions]);
    
    // Generate GradingStudentList from API data, filtered by currently selected assignment
    const GradingStudentList = useMemo(() => {
        if (!currentFileType || !currentCourse) {
            return [];
        }
        
        // Find the specific assignment that matches the selected file (assignment)
        const selectedAssignment = assignmentData.find(assignment => 
            assignment.id === currentFileType.id && assignment.courseId === currentCourse.id
        );
        
        if (!selectedAssignment || !selectedAssignment.submissions) {
            return [];
        }
        
        // Return submissions for the selected assignment only
        return selectedAssignment.submissions.map(submission => ({
            id: submission.id || submission.submissionId,
            student_profile: "/icons/grading/avatar_base.png",
            student_name: submission.studentName,
            student_email: submission.studentEmail,
            isSubmitted: true, // If there's a submission, it's submitted
            isCorrected: submission.grade !== null && submission.grade !== undefined && submission.grade !== '',
            submitTime: submission.date,
            score: submission.grade,
            submissionComment: submission.comment
        }));
    }, [assignmentData, currentFileType, currentCourse]);

    // Fetch submission files when an active student is selected
    useEffect(() => {
        const fetchFiles = async () => {
            // console.log(GradingStudentList)
            // Get the actual student object from the list using the index
            const selectedStudent = GradingStudentList[activeStudent];
            
            if (selectedStudent && selectedStudent.id) {
                const files = await fetchSubmissionFiles(selectedStudent.id);
                setSubmissionFiles(files);
                // Fetch PDF content if files are available
                if (files.length > 0 && files[0].path) {
                    const pdfData = await fetchPdfContent(files[0].path);
                    console.log('PDF data returned:', pdfData);
                    console.log(pdfData.blobUrl)
                    setPdfUrl(pdfData);
                } else {
                    setPdfUrl(null);
                }
            } else {
                setSubmissionFiles([]);
                setPdfUrl(null);
            }
        };
        
        fetchFiles();
    }, [activeStudent, GradingStudentList]);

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
                            <h1>{currentCourse.name}</h1>
                            <img
                                className="courses-dropdown-icon"
                                src="/icons/grading/arrow-down.png"
                                alt="courses"
                            />
                            <CourseMenu
                                anchorRef={courseBtnRef}
                                visible={courseMenuOpen}
                                courseOptions={assignmentOptions}
                                onSelect={(c) => {
                                    setCurrentCourse(c);
                                    const courseIndex = assignmentOptions.findIndex(course => course.id === c.id);
                                    setCurrentCourseIndex(courseIndex !== -1 ? courseIndex : 0);
                                    setActiveStudent(0); // Reset to first student when course changes
                                }}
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
                                        fileOptions={dynamicFileOptions}
                                        onSelect={f => setCurrentFileType(f)}
                                        close={() => setFileMenuOpen(false)}
                                    />
                                </div>
                                <div className="spacer" />
                                <div className="corrected-box">
                                    <p
                                        className={!isCorrected ? "active" : ""}
                                        onClick={() => { 
                                            setIsCorrected(false); 
                                            const firstUngradedIndex = GradingStudentList.findIndex(student => student.isCorrected === false);
                                            setActiveStudent(firstUngradedIndex !== -1 ? firstUngradedIndex : -1);
                                        }}
                                    >
                                        Ungraded
                                    </p>
                                    <p
                                        className={isCorrected ? "active" : ""}
                                        onClick={() => { 
                                            setIsCorrected(true); 
                                            const firstGradedIndex = GradingStudentList.findIndex(student => student.isCorrected === true);
                                            setActiveStudent(firstGradedIndex !== -1 ? firstGradedIndex : -1);
                                        }}
                                    >
                                        Graded
                                    </p>
                                </div>
                            </div>
                            <div className="horizontal-divider"></div>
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
                                            {studentItem.isCorrected && (
                                                <>
                                                    <span className="meta-spacer" />
                                                    <span>Score: {studentItem.score}</span>
                                                </>
                                            )}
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
                                    <p>{currentFileType.label}</p>
                                </div>
                                <div className="task-tab">
                                    <h1>Submission time</h1>
                                    <p>{GradingStudentList.length > 0 && GradingStudentList[activeStudent] ? GradingStudentList[activeStudent].submitTime : 'Loading...'}</p>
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
                                    <h1 className="title-with-scoring-header-title">{currentFileType.label}</h1>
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
                                            submissionId={GradingStudentList.length > 0 && GradingStudentList[activeStudent] ? GradingStudentList[activeStudent].id : null}
                                            user={user}
                                            refreshCallback={fetchAssignmentData}
                                        />
                                    </div>
                                </div>
                                <div className="image-box">
                                    {/* Render PDF/Image content with clean conditional logic */}
                                    {(() => {
                                        // If we have PDF/image data loaded
                                        if (pdfUrl && (pdfUrl.blobUrl || pdfUrl.dataUrl)) {
                                            return (
                                                <div style={{ width: '100%', height: '600px', position: 'relative' }}>
                                                    {/* Debug info */}
                                                    <div style={{
                                                        position: 'absolute',
                                                        top: '5px',
                                                        right: '5px',
                                                        backgroundColor: 'rgba(0,0,0,0.7)',
                                                        color: 'white',
                                                        padding: '5px',
                                                        fontSize: '10px',
                                                        borderRadius: '3px',
                                                        zIndex: 1000,
                                                        maxWidth: '200px',
                                                        wordBreak: 'break-all'
                                                    }}>
                                                        Type: {pdfUrl.contentType || 'Unknown'}
                                                        <br />URL: {pdfUrl.blobUrl ? pdfUrl.blobUrl.substring(0, 20) + '...' : 'No URL'}
                                                    </div>

                                                    {/* Display content based on type */}
                                                    {pdfUrl.isImage ? (
                                                        <div style={{ width: '100%', height: '100%', position: 'relative' }}>
                                                            <img
                                                                src={pdfUrl.dataUrl || pdfUrl.blobUrl}
                                                                alt="Submission Image"
                                                                style={{
                                                                    width: '100%',
                                                                    height: '100%',
                                                                    objectFit: 'contain',
                                                                    border: '1px solid #ccc',
                                                                    borderRadius: '8px',
                                                                    backgroundColor: '#fff'
                                                                }}
                                                                onError={(e) => {
                                                                    e.target.style.display = 'none';
                                                                    const fallback = e.target.nextElementSibling;
                                                                    if (fallback) fallback.style.display = 'flex';
                                                                }}
                                                            />
                                                            {/* Fallback content for failed image loads */}
                                                            <div style={{
                                                                display: 'none',
                                                                width: '100%',
                                                                height: '100%',
                                                                flexDirection: 'column',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                border: '1px solid #ccc',
                                                                borderRadius: '8px',
                                                                backgroundColor: '#f8f9fa',
                                                                color: '#666',
                                                                gap: '15px',
                                                                padding: '20px'
                                                            }}>
                                                                <div style={{ fontSize: '18px', fontWeight: 'bold' }}>Image Preview Not Available</div>
                                                                <div style={{ fontSize: '14px', textAlign: 'center' }}>The image could not be displayed. It might be corrupted or in an unsupported format.</div>
                                                                <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                                                    <button 
                                                                        onClick={() => window.open(pdfUrl.blobUrl || pdfUrl.dataUrl, '_blank')}
                                                                        style={{
                                                                            padding: '10px 20px',
                                                                            backgroundColor: '#007bff',
                                                                            color: 'white',
                                                                            border: 'none',
                                                                            borderRadius: '5px',
                                                                            cursor: 'pointer',
                                                                            fontSize: '14px'
                                                                        }}
                                                                    >
                                                                        Try Opening in New Tab
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div style={{ width: '100%', height: '100%', position: 'relative' }}>
                                                            {/* Debug info for PDF */}
                                                            <div style={{
                                                                position: 'absolute',
                                                                top: '5px',
                                                                left: '5px',
                                                                backgroundColor: 'rgba(0,0,0,0.7)',
                                                                color: 'white',
                                                                padding: '5px',
                                                                fontSize: '10px',
                                                                borderRadius: '3px',
                                                                zIndex: 1000
                                                            }}>
                                                            </div>
                                                            
                                                            {/* PDF.js-based PDF viewer */}
                                                            <PDFViewer 
                                                                pdfData={pdfUrl}
                                                                style={{
                                                                    width: '100%',
                                                                    height: '100%',
                                                                    border: '1px solid #ccc',
                                                                    borderRadius: '8px',
                                                                    backgroundColor: '#fff',
                                                                    overflow: 'auto'
                                                                }}
                                                            />
                                                            
                                                            {/* Fallback buttons if embed doesn't work */}
                                                            <div style={{
                                                                position: 'absolute',
                                                                bottom: '10px',
                                                                right: '10px',
                                                                display: 'flex',
                                                                gap: '10px',
                                                                zIndex: 1000
                                                            }}>
                                                                <button 
                                                                    onClick={() => window.open(pdfUrl.blobUrl, '_blank')}
                                                                    style={{
                                                                        padding: '8px 16px',
                                                                        backgroundColor: '#007bff',
                                                                        color: 'white',
                                                                        border: 'none',
                                                                        borderRadius: '4px',
                                                                        cursor: 'pointer',
                                                                        fontSize: '12px',
                                                                        boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                                                                    }}
                                                                >
                                                                    Open in New Tab
                                                                </button>
                                                                <button 
                                                                    onClick={() => downloadPdfFile(submissionFiles[0]?.path)}
                                                                    style={{
                                                                        padding: '8px 16px',
                                                                        backgroundColor: '#28a745',
                                                                        color: 'white',
                                                                        border: 'none',
                                                                        borderRadius: '4px',
                                                                        cursor: 'pointer',
                                                                        fontSize: '12px',
                                                                        boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                                                                    }}
                                                                >
                                                                    Download
                                                                </button>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        }
                                        
                                        // If we have submission files but no loaded data yet
                                        if (submissionFiles.length > 0 && submissionFiles[0]?.path) {
                                            return (
                                                <div style={{ 
                                                    width: '100%', 
                                                    height: '600px', 
                                                    display: 'flex', 
                                                    flexDirection: 'column',
                                                    alignItems: 'center', 
                                                    justifyContent: 'center',
                                                    backgroundColor: '#f5f5f5',
                                                    borderRadius: '8px',
                                                    color: '#666',
                                                    gap: '10px',
                                                    padding: '20px'
                                                }}>
                                                    <p>Loading PDF...</p>
                                                    <p style={{ fontSize: '12px' }}>File: {submissionFiles[0]?.path?.split('/').pop() || 'Unknown file'}</p>
                                                    <div style={{ display: 'flex', gap: '10px' }}>
                                                        <button 
                                                            onClick={() => downloadPdfFile(submissionFiles[0]?.path)}
                                                            style={{
                                                                padding: '8px 16px',
                                                                backgroundColor: '#007bff',
                                                                color: 'white',
                                                                border: 'none',
                                                                borderRadius: '4px',
                                                                cursor: 'pointer',
                                                                fontSize: '14px'
                                                            }}
                                                        >
                                                            Download PDF
                                                        </button>
                                                        <button 
                                                            onClick={async () => {
                                                                const pdfData = await fetchPdfContent(submissionFiles[0].path);
                                                                if (pdfData && pdfData.dataUrl) {
                                                                    window.open(pdfData.dataUrl, '_blank');
                                                                }
                                                            }}
                                                            style={{
                                                                padding: '8px 16px',
                                                                backgroundColor: '#28a745',
                                                                color: 'white',
                                                                border: 'none',
                                                                borderRadius: '4px',
                                                                cursor: 'pointer',
                                                                fontSize: '14px'
                                                            }}
                                                        >
                                                            Open in New Tab
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        }
                                        
                                        // Default: No submission file available
                                        return (
                                            <div style={{ 
                                                width: '100%', 
                                                height: '600px', 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                justifyContent: 'center',
                                                backgroundColor: '#f5f5f5',
                                                borderRadius: '8px',
                                                color: '#666'
                                            }}>
                                                <p>No submission file available</p>
                                            </div>
                                        );
                                    })()}
                                </div>
                                {GradingStudentList[activeStudent]?.submissionComment && 
                                 GradingStudentList[activeStudent].submissionComment.trim() !== '' && (
                                    <div className="comments-section">
                                        <h3>Comments</h3>
                                        <div className="comments-list">
                                            <div className="comment-item">
                                                <div className="comment-header">
                                                    <span className="comment-author">Instructor</span>
                                                    <span className="comment-date">2025-01-15 14:30</span>
                                                </div>
                                                <div className="comment-content">
                                                    <p>{GradingStudentList[activeStudent].submissionComment}</p>
                                                </div>
                                            </div>
                                            {/* <div className="comment-item">
                                                <div className="comment-header">
                                                    <span className="comment-author">AI Assistant</span>
                                                    <span className="comment-date">2025-01-15 14:25</span>
                                                </div>
                                                <div className="comment-content">
                                                    <p>Your code demonstrates good problem-solving skills. The logic is clear and well-structured. Keep practicing with different algorithms to improve your efficiency.</p>
                                                </div>
                                            </div> */}
                                        </div>
                                    </div>
                                )}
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
                        <p>AI Score</p>
                    </div>
                    <GradingPopup
                        isOpen={isGradingPopupOpen}
                        onClose={() => setIsGradingPopupOpen(false)}
                        submissionId={GradingStudentList.length > 0 && GradingStudentList[activeStudent] ? GradingStudentList[activeStudent].id : null}
                        refreshCallback={fetchAssignmentData}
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
                            submissionId={GradingStudentList.length > 0 && GradingStudentList[activeStudent] ? GradingStudentList[activeStudent].id : null}
                            refreshCallback={fetchAssignmentData}
                        />
                    )}
                </div>
            </div>
        </div>
    )
}

export default Grading;
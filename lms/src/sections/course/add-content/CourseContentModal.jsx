import React, { useState, useEffect, useRef } from 'react';
import styles from './modal.module.scss';
import { DocumentText, Document, Video, Clock, ArrowDown2, Task, Book, Link2, More } from 'iconsax-react';
import FileUpload from '../../dashboard/new-content/create-content/file-upload';

const CourseContentModal = ({ isOpen, onClose, initialDetails, onSave }) => {
    const [details, setDetails] = useState(initialDetails);
    const hasContents = Array.isArray(details.contents) && details.contents.length > 0;
    const description = hasContents ? details.contents[0].description : details.description;
    const title = hasContents ? details.description : details.title; 
    const [file, setFile] = useState(null);
    useEffect(() => {
        const hasContents = Array.isArray(details.contents) && details.contents.length > 0;
        const initialFile = hasContents ? details.contents[0].file : null;
        setFile(initialFile);
      }, [details]);
    const handleChangeContentFn = hasContents
    ? (e) => handleChangeContent(0, 'description', e.target.value)
    : (e) => handleChange('description', e.target.value);

    const handleChangeFn = hasContents
    ? (e) => handleChange('description', e.target.value)
    : (e) => handleChange('title', e.target.value);
    
    const textareaRef = useRef(null);
    const [showAIBox, setShowAIBox] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [selectedType, setSelectedType] = useState('Article');
    const aiTypes = ['Essay', 'Outline', 'Case Study', 'Article'];
    const [showAITypeBox, setShowAITypeBox] = useState(false);
    const aiTypeBoxRef = useRef(null);
    const [showFloatingToolbar, setShowFloatingToolbar] = useState(false);
    const [toolbarPos, setToolbarPos] = useState({ x: 0, y: 0 });
    const editorRef = useRef(null);
    const [showAIToolbarDropdown, setShowAIToolbarDropdown] = useState(false);
    const aiToolbarDropdownRef = useRef(null);
    const [showColorDropdown, setShowColorDropdown] = useState(false);
    const [selectedTextColor, setSelectedTextColor] = useState('#000000');
    const [selectedBgColor, setSelectedBgColor] = useState('#FFFFFF');
    const colorDropdownRef = useRef(null);
    const modalContentRef = useRef(null);
    const [colorDropdownSelection, setColorDropdownSelection] = useState(null);
    const [showActionsDropdown, setShowActionsDropdown] = useState(false);
    const actionsDropdownRef = useRef(null);
    const [showBasicBlocks, setShowBasicBlocks] = useState(false);
    const [basicBlocksPos, setBasicBlocksPos] = useState({ x: 0, y: 0 });
    const basicBlocksRef = useRef(null);
    const textColors = [
        '#000000', '#616161', '#A3A4A7', '#4F39C7', '#5143DE', '#26847C',
        '#16AD7F', '#D4309C', '#F270C0', '#E55228', '#FCA603', '#2B9FDA',
    ];
    const bgColors = [
        '#FFFFFF', '#9AA0A7', '#C2C8CD', '#E5E5E5', '#F3F3F3', '#F3F3F3',
        '#FCE8F4', '#F7E1E2', '#EFEDFB', '#DEF2F9', '#DBFCF2', '#FFF5E1',
    ];

    useEffect(() => {
        setDetails(initialDetails);
    }, [initialDetails]);

    const resize = () => {
        const el = textareaRef.current;
        if (el) {
            el.style.height = "auto";
            el.style.height = `${el.scrollHeight}px`;
        }
    };

    useEffect(() => {
        if (isOpen) {
            resize();
        }
    }, [isOpen, details?.description]);

    useEffect(() => {
        if (!showAITypeBox) return;
        function handleClickOutside(event) {
            if (aiTypeBoxRef.current && !aiTypeBoxRef.current.contains(event.target)) {
                setShowAITypeBox(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showAITypeBox]);

    const handleChange = (field, value) => {
        setDetails(prev => ({ ...prev, [field]: value }));
    };

    const handleChangeContent = (index, field, value) => {
        setDetails(prev => ({ ...prev, contents: [...prev.contents.slice(0, index), { [field]: value }, ...prev.contents.slice(index + 1)] }));
    };

    const handleSave = () => {
        if (file && hasContents) {
            details.contents[0].file = file;
        }
        onSave(details);
        onClose();
    };
    
    const handleClose = () => {
        onClose();
    };

    const handleEditorInput = () => {
        handleChange('description', editorRef.current.innerHTML);
    };

    const handleEditorContextMenu = (e) => {
        e.preventDefault();
        setToolbarPos({ x: e.clientX, y: e.clientY });
        setShowFloatingToolbar(true);
    };

    useEffect(() => {
        const saveSelection = () => {
            const sel = window.getSelection();
            if (
                sel &&
                sel.rangeCount > 0 &&
                editorRef.current &&
                editorRef.current.contains(sel.anchorNode) &&
                !sel.isCollapsed // Only save if not collapsed
            ) {
                const range = sel.getRangeAt(0);
                setColorDropdownSelection(range.cloneRange());
            }
        };
        const editor = editorRef.current;
        if (editor) {
            editor.addEventListener('mouseup', saveSelection);
            editor.addEventListener('keyup', saveSelection);
        }
        document.addEventListener('selectionchange', saveSelection);
        return () => {
            if (editor) {
                editor.removeEventListener('mouseup', saveSelection);
                editor.removeEventListener('keyup', saveSelection);
            }
            document.removeEventListener('selectionchange', saveSelection);
        };
    }, [editorRef]);

    useEffect(() => {
        if (!showFloatingToolbar) return;
        function handleClickOutside(event) {
            if (editorRef.current && !editorRef.current.contains(event.target)) {
                setShowFloatingToolbar(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showFloatingToolbar]);

    const handleToolbarAction = (command, value = null) => {
        if (colorDropdownSelection && editorRef.current) {
            editorRef.current.focus();
            const sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(colorDropdownSelection);
        }
        if (value) {
            document.execCommand(command, false, value);
        } else {
        document.execCommand(command, false, null);
        }
        setShowFloatingToolbar(false);
        editorRef.current && editorRef.current.focus();
        handleEditorInput();
    };

    // Add a helper function for applying text color
    const applyTextColor = (color) => {
        if (colorDropdownSelection && editorRef.current) {
            editorRef.current.focus();
            const sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(colorDropdownSelection);
            let success = false;
            try {
                success = document.execCommand('foreColor', false, color);
            } catch (e) {
                success = false;
            }
            if (!success) {
                // Fallback: manually wrap selection in span
                const range = sel.getRangeAt(0);
                if (!range.collapsed) {
                    const span = document.createElement('span');
                    span.style.color = color;
                    span.appendChild(range.extractContents());
                    range.insertNode(span);
                    // Move selection after the inserted span
                    range.setStartAfter(span);
                    range.collapse(true);
                    sel.removeAllRanges();
                    sel.addRange(range);
                }
            }
            setSelectedTextColor(color);
            setShowColorDropdown(false);
            // Update the editor's HTML and call the change handler
            handleEditorInput();
        }
    };

    // Local Rich Text Editor (copied from rich-textarea.jsx, but controlled)
    function CourseRichTextEditor({ value, onChange, placeholder = "Write something here..." }) {
        const editorRef = useRef(null);
        const [isEmpty, setIsEmpty] = useState(true);

        useEffect(() => {
            if (editorRef.current && value !== editorRef.current.innerHTML) {
                editorRef.current.innerHTML = value || '';
                setIsEmpty(!value || value === '' || editorRef.current.innerText.trim() === '');
            }
        }, [value]);

        const handleInput = () => {
            const html = editorRef.current.innerHTML;
            setIsEmpty(editorRef.current.innerText.trim() === "");
            if (onChange) onChange(html);
        };
        const applyFormat = (command) => {
            document.execCommand(command, false, null);
            editorRef.current.focus();
            handleInput();
        };

        return (
            <div className="w-full mt-2 p-2 bg-transparent rounded-xl border border-[rgba(203,213,224,1)]">
                {/* Toolbar */}
                <div className="flex space-x-3 text-gray-500 text-sm pb-2">
                    <img src="/icons/add-content/text-bold.png" onClick={() => applyFormat("bold")} className="cursor-pointer"/>
                    <img src="/icons/add-content/text-italic.png" onClick={() => applyFormat("italic")} className="cursor-pointer"/>
                    <img src="/icons/add-content/text-underline.png" onClick={() => applyFormat("underline")} className="cursor-pointer"/>
                </div>
                <div className="w-full border-t border-dashed border-[rgba(203,213,224,1)] mb-2" />
                {/* Editable Content Area */}
                <div className="relative w-full min-h-[60px] p-1 rounded-lg">
                    {/* Placeholder */}
                    {isEmpty && (
                        <span className="absolute text-gray-400 pointer-events-none select-none">
                            {placeholder}
                        </span>
                    )}
                    {/* Editable Box */}
                    <div
                        ref={editorRef}
                        contentEditable
                        suppressContentEditableWarning
                        onInput={handleInput}
                        className="w-full min-h-[60px] outline-none text-gray-700"
                        style={{ position: 'relative', zIndex: 1 }}
                    />
                </div>
            </div>
        );
    }

    // Ask AI popup: open on hover or click, close on outside click or typing
    useEffect(() => {
        if (!showAIToolbarDropdown) return;
        function handleClickOutside(event) {
            if (
                aiToolbarDropdownRef.current &&
                !aiToolbarDropdownRef.current.contains(event.target)
            ) {
                setShowAIToolbarDropdown(false);
            }
        }
        function handleEditorInputOrFocus() {
            setShowAIToolbarDropdown(false);
        }
        document.addEventListener('mousedown', handleClickOutside);
        if (editorRef.current) {
            editorRef.current.addEventListener('input', handleEditorInputOrFocus);
            editorRef.current.addEventListener('focus', handleEditorInputOrFocus);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            if (editorRef.current) {
                editorRef.current.removeEventListener('input', handleEditorInputOrFocus);
                editorRef.current.removeEventListener('focus', handleEditorInputOrFocus);
            }
        };
    }, [showAIToolbarDropdown]);

    // Close color dropdown on outside click
    useEffect(() => {
        if (!showColorDropdown) return;
        function handleClickOutside(event) {
            if (colorDropdownRef.current && !colorDropdownRef.current.contains(event.target)) {
                setShowColorDropdown(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showColorDropdown]);

    // Close actions dropdown on outside click
    useEffect(() => {
        if (!showActionsDropdown) return;
        function handleClickOutside(event) {
            if (actionsDropdownRef.current && !actionsDropdownRef.current.contains(event.target)) {
                setShowActionsDropdown(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showActionsDropdown]);

    // Close basic blocks popup on outside click
    useEffect(() => {
        if (!showBasicBlocks) return;
        function handleClickOutside(event) {
            if (basicBlocksRef.current && !basicBlocksRef.current.contains(event.target)) {
                setShowBasicBlocks(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showBasicBlocks]);

    if (!isOpen) {
        return null;
    }

    return (
        <div className={styles.modalBackdrop} onClick={handleClose}>
            <div
                className={styles.modalContent}
                ref={modalContentRef}
                style={{ backgroundColor: selectedBgColor }}
                onClick={e => e.stopPropagation()}
            >
                 <div className={styles.modalHeader}>
                    <h2>Course Content</h2>
                    <button onClick={handleClose} className={styles.closeButton}>×</button>
                </div>
                <div className={styles.modalBody}>
                    {/* Title Input */}
                    <input
                        type="text"
                        value={title}
                        onChange={handleChangeFn}
                        placeholder="Enter a course title"
                        className={styles.titleInput}
                    />
                    {/* Description Input */}
                    <div className="flex flex-col items-start relative">
                        <div className="flex items-center gap-1 ml-[-2.5rem] ">
                            <img className="cursor-pointer" src="/icons/course/add.png" alt="add" />
                            <img className="cursor-pointer mr-2" src="/icons/course/more2.png" onClick={() => setShowFloatingToolbar(true)} alt="more" />
                            {showFloatingToolbar && (
                                <div className="relative z-[9999] bg-white rounded-lg shadow-[0_4px_24px_rgba(0,0,0,0.10)] 
                                                flex items-center px-3 gap-3 border border-gray-200 max-w-full">
                                    {/* Ask AI with click-to-toggle popup */}
                                    <div
                                        style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer', position: 'relative' }}
                                        onMouseEnter={() => setShowAIToolbarDropdown(true)}
                                        onClick={e => { e.stopPropagation(); setShowAIToolbarDropdown(true); }}
                                    >
                                        <img src="/icons/ai-helper.png" alt="Ask AI" style={{ width: 20, height: 20 }} />
                                        <span style={{ fontWeight: 500, fontSize: 14, color: '#4A5568' }}>Ask AI</span>
                                        {showAIToolbarDropdown && (
                                            <div
                                                ref={aiToolbarDropdownRef}
                                                style={{
                                                    position: 'absolute',
                                                    top: '100%',
                                                    left: 0,
                                                    marginTop: 8,
                                                    background: '#fff',
                                                    borderRadius: 12,
                                                    boxShadow: '0 4px 24px rgba(0,0,0,0.10)',
                                                    minWidth: 220,
                                                    zIndex: 1000,
                                                    padding: '8px 0',
                                                    border: '1px solid #E2E8F0',
                                                }}
                                                onClick={e => e.stopPropagation()}
                                            >
                                                <div style={{ fontWeight: 600, fontSize: 14, color: '#A0AEC0', padding: '8px 16px' }}>Write with AI</div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 16px', cursor: 'pointer' }}>
                                                    <img src="/icons/edit.png" alt="Continue writing" style={{ width: 20, height: 20 }} />
                                                    <span style={{ color: '#4A5568' }}>Continue writing</span>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 16px', cursor: 'pointer' }}>
                                                    <img src="/icons/magicpen.png" alt="Fix spelling and grammar" style={{ width: 20, height: 20 }} />
                                                    <span style={{ color: '#4A5568' }}>Fix Spelling and grammar</span>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 16px', cursor: 'pointer' }}>
                                                    <img src="/icons/clipboard-tick.png" alt="Simplify" style={{ width: 20, height: 20 }} />
                                                    <span style={{ color: '#4A5568' }}>Simplify</span>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 16px', cursor: 'pointer' }}>
                                                    <img src="/icons/summarize.png" alt="Summarize" style={{ width: 20, height: 20 }} />
                                                    <span style={{ color: '#4A5568' }}>Summarize</span>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 16px', cursor: 'pointer' }}>
                                                    <img src="/icons/translate.png" alt="Translate" style={{ width: 20, height: 20 }} />
                                                    <span style={{ color: '#4A5568' }}>Translate</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    {/* Divider */}
                                    <div style={{ width: 1, height: 24, background: '#E2E8F0', margin: '0 8px' }} />
                                    {/* Color Dropdown (toolbar) - hoverable parent, large hit area */}
                                    <div
                                        style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer', position: 'relative', minHeight: 32 }}
                                        onMouseEnter={() => {
                                            setShowColorDropdown(true);
                                            setShowAIToolbarDropdown(false);
                                        }}
                                        onMouseLeave={() => setShowColorDropdown(false)}
                                    >
                                        <span style={{ fontWeight: 500, fontSize: 14, color: '#4A5568' }}>Color</span>
                                        <span style={{
                                            display: 'inline-block',
                                            width: 20,
                                            height: 20,
                                            borderRadius: '50%',
                                            background: selectedTextColor,
                                            border: '1px solid #E2E8F0',
                                            textAlign: 'center',
                                            lineHeight: '20px',
                                            fontWeight: 600,
                                            color: '#A0AEC0',
                                            fontSize: 14,
                                        }}>A</span>
                                        <img
                                            src="/icons/add-content/arrow-down.png"
                                            alt="arrow"
                                            style={{ width: 14, height: 14 }}
                                        />
                                        {showColorDropdown && (
                                            <div
                                                ref={colorDropdownRef}
                                                style={{
                                                    position: 'absolute',
                                                    top: '100%',
                                                    left: 0,
                                                    marginTop: 8,
                                                    background: '#fff',
                                                    borderRadius: 12,
                                                    boxShadow: '0 4px 24px rgba(0,0,0,0.10)',
                                                    minWidth: 260,
                                                    zIndex: 2000,
                                                    padding: '16px 20px',
                                                    border: '1px solid #E2E8F0',
                                                }}
                                                onMouseEnter={() => setShowColorDropdown(true)}
                                                onMouseLeave={() => setShowColorDropdown(false)}
                                                onClick={e => e.stopPropagation()}
                                            >
                                                <div style={{ fontWeight: 600, fontSize: 14, color: '#A0AEC0', marginBottom: 8 }}>Text Color</div>
                                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 24px)', gap: 10, marginBottom: 16 }}>
                                                    {textColors.map(color => (
                                                        <div
                                                            key={color}
                                                            style={{ width: 24, height: 24, borderRadius: '50%', background: color, border: '1.5px solid #E2E8F0', position: 'relative', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                                            onClick={() => {
                                                                applyTextColor(color);
                                                            }}
                                                        >
                                                            {selectedTextColor === color && (
                                                                <img src="/icons/white-check.png" alt="selected" style={{ width: 10, height: 10, objectFit: 'contain' }} />
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                                <div style={{ fontWeight: 600, fontSize: 14, color: '#A0AEC0', marginBottom: 8 }}>Background Color</div>
                                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 24px)', gap: 10 }}>
                                                    {bgColors.map(color => (
                                                        <div
                                                            key={color}
                                                            style={{ width: 24, height: 24, borderRadius: '50%', background: color, border: '1.5px solid #E2E8F0', position: 'relative', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                                            onClick={() => {
                                                                setSelectedBgColor(color);
                                                                setShowColorDropdown(false);
                                                            }}
                                                        >
                                                            {selectedBgColor === color && (
                                                                <img src="/icons/black-check.png" alt="selected" style={{ width: 10, height: 10, objectFit: 'contain' }} />
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    {/* Divider */}
                                    <div style={{ width: 1, height: 24, background: '#E2E8F0', margin: '0 8px' }} />
                                    {/* Formatting Icons */}
                                    <img src="/icons/add-content/text-bold.png" alt="Bold" style={{ width: 20, height: 20, cursor: 'pointer' }} onMouseDown={e => { e.preventDefault(); handleToolbarAction('bold'); }} />
                                    <img src="/icons/add-content/text-italic.png" alt="Italic" style={{ width: 20, height: 20, cursor: 'pointer' }} onMouseDown={e => { e.preventDefault(); handleToolbarAction('italic'); }} />
                                    <img src="/icons/add-content/text-underline.png" alt="Underline" style={{ width: 20, height: 20, cursor: 'pointer' }} onMouseDown={e => { e.preventDefault(); handleToolbarAction('underline'); }} />
                                    {/* Divider */}
                                    <div style={{ width: 1, height: 24, background: '#E2E8F0', margin: '0 8px' }} />
                                    {/* Hyperlink */}
                                    <img src="/icons/link-2.png" alt="Underline" style={{ width: 20, height: 20, cursor: 'pointer' }} />
                                    {/* Divider */}
                                    <div style={{ width: 1, height: 24, background: '#E2E8F0', margin: '0 8px' }} />
                                    {/* More/Options */}
                                    <img src="/icons/more.png" alt="More" style={{ width: 20, height: 20, cursor: 'pointer' }} onClick={e => {
                                        setShowFloatingToolbar(false);
                                        // If toolbarPos is (0,0), use a default offset near the editor
                                        console.log('More button clicked. toolbarPos:', toolbarPos);
                                        const minX = toolbarPos.x === 0 ? 100 : toolbarPos.x;
                                        const minY = toolbarPos.y === 0 ? 200 : toolbarPos.y;
                                        setShowBasicBlocks(true);
                                        setBasicBlocksPos({ x: minX, y: minY });
                                    }} />
                                </div>
                            )}
                        </div>
                        {/* Description Textarea */}
                        <div className="flex items-start w-full mt-[-1.2rem]">
                            {description === "" && (
                                <img className="w-5 h-5 mr-2" src="/icons/course/edit-3.png" alt="edit-icon"/>
                            )}
                            <textarea
                                    ref={textareaRef}
                                    placeholder="Write Course Description..."
                                    className="w-full h-full resize-none border-none bg-transparent focus:outline-none placeholder-gray-400"
                                    onChange={handleChangeContentFn}
                                    value={description}
                            />
                        </div>
                        {/* AI Writer */}
                        {description === "" && (
                        <div className="text-base text-gray-400 w-full cursor-pointer flex items-center hover:bg-[rgba(226,232,240,1)] rounded-md p-2" onClick={() => setShowAITypeBox(true)}>
                                <img className="inline-flex mr-2" src="/icons/course/ai-start.png" alt="ai-start" />
                                <span>Write an article about</span>
                        </div>
                        )}
                        {showAITypeBox && (
                            <div ref={aiTypeBoxRef} className="absolute left-0 top-full bg-white rounded-[12px] shadow-[0_4px_24px_rgba(0,0,0,0.10)] min-w-[220px] z-[100] py-2">
                                <div className={styles.aiTypeOption} onClick={() => setShowAITypeBox(false)}>
                                    <Document size="24" color="#23272E" style={{ marginRight: 12 }} />
                                    <span className={styles.aiTypeText}>Essay</span>
                                </div>
                                <div className={styles.aiTypeOption} onClick={() => setShowAITypeBox(false)}>
                                    <Task size="24" color="#23272E" style={{ marginRight: 12 }} />
                                    <span className={styles.aiTypeText}>Outline</span>
                                </div>
                                <div className={styles.aiTypeOption} onClick={() => setShowAITypeBox(false)}>
                                    <Book size="24" color="#23272E" style={{ marginRight: 12 }} />
                                    <span className={styles.aiTypeText}>Case Study</span>
                                </div>
                                <div className={styles.aiTypeOption} onClick={() => setShowAITypeBox(false)}>
                                    <DocumentText size="24" color="#23272E" style={{ marginRight: 12 }} />
                                    <span className={styles.aiTypeText}>Article</span>
                                </div>
                            </div>
                        )}
                    </div>
                    {/* File Upload */}
                    <div className="mt-20"/>
                    <FileUpload file={file} setFile={setFile}/>
                </div>
                {/* Publish Button */}
                <div className={styles.modalFooter}>
                    <button className={styles.publishButtonDraft} onClick={handleSave}>Save as draft</button>
                    <button className={styles.publishButton} onClick={handleSave}>Publish</button>
                </div>
            </div>
            {showAIBox && (
                <div className={styles.aiBoxBackdrop} onClick={() => setShowAIBox(false)}>
                    <div className={styles.aiBox} onClick={e => e.stopPropagation()}>
                        <div className={styles.aiBoxHeader}>
                            <h2>Course Content</h2>
                            <button onClick={() => setShowAIBox(false)} className={styles.closeButton}>×</button>
                        </div>
                        <div className={styles.aiBoxBody}>
                            <h3 style={{ fontWeight: 600, fontSize: '20px', marginBottom: 8 }}>Intro to JS: Drawing & Animation</h3>
                            <div className={styles.detailRow}><span><Clock size="24" color="#4A5568"/> Release time</span><span className={styles.detailValue}>Thu May 15th · 1:00 AM</span></div>
                            <div className={styles.detailRow}><span><DocumentText size="24" color="#4A5568"/> File</span><span className={styles.detailValue}>[CS01]Computer programming...</span></div>
                            <div className={styles.detailRow}><span><Video size="24" color="#4A5568"/> Video</span><span className={styles.detailValue}>[CS01]Computer programming...</span></div>
                            <div style={{ margin: '24px 0 16px 0' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <div style={{ position: 'relative', width: '100%' }}>
                                        <div
                                            style={{
                                                border: '1px solid #E2E8F0',
                                                borderRadius: 8,
                                                padding: '8px 12px',
                                                background: '#F7FAFC',
                                                display: 'flex',
                                                alignItems: 'center',
                                                cursor: 'pointer',
                                                width: '100%'
                                            }}
                                            onClick={() => setDropdownOpen(v => !v)}
                                        >
                                            <span style={{ color: '#A0AEC0', marginRight: 8 }}>✎</span>
                                            <span style={{ flex: 1 }}>Write an article about</span>
                                            <span style={{ color: '#4A5568', fontWeight: 500 }}>{selectedType}</span>
                                            <ArrowDown2 size="18" style={{ marginLeft: 8 }} />
                                        </div>
                                        {dropdownOpen && (
                                            <div style={{
                                                position: 'absolute',
                                                top: '100%',
                                                left: 0,
                                                background: '#fff',
                                                border: '1px solid #E2E8F0',
                                                borderRadius: 8,
                                                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                                                zIndex: 10,
                                                width: '100%',
                                                marginTop: 4
                                            }}>
                                                {aiTypes.map(type => (
                                                    <div
                                                        key={type}
                                                        style={{ padding: '8px 16px', cursor: 'pointer', color: '#4A5568' }}
                                                        onClick={() => { setSelectedType(type); setDropdownOpen(false); }}
                                                    >
                                                        {type}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className={styles.modalFooter} style={{ justifyContent: 'flex-end' }}>
                            <button className={styles.publishButtonDraft} disabled>Publish</button>
                            <button className={styles.publishButton}>Publish</button>
                        </div>
                    </div>
                </div>
            )}
            {/* Basic Blocks Popup */}
            {showBasicBlocks && (
                <div
                    ref={basicBlocksRef}
                    style={{
                        position: 'fixed',
                        left: basicBlocksPos.x,
                        top: basicBlocksPos.y,
                        zIndex: 4000,
                        background: '#fff',
                        borderRadius: 12,
                        boxShadow: '0 4px 24px rgba(0,0,0,0.10)',
                        minWidth: 220,
                        padding: '12px 0',
                        border: '2px solid #E2E8F0',
                    }}
                >
                    {console.log('Rendering Basic Blocks popup at', basicBlocksPos)}
                    <div style={{ fontWeight: 600, fontSize: 14, color: '#A0AEC0', padding: '8px 16px' }}>Basic Blocks</div>
                    <div style={{ padding: '8px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }} onClick={() => { handleToolbarAction('formatBlock', 'div'); setShowBasicBlocks(false); }}>Text</div>
                    <div style={{ padding: '8px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }} onClick={() => { handleToolbarAction('formatBlock', 'h1'); setShowBasicBlocks(false); }}>Heading 1</div>
                    <div style={{ padding: '8px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }} onClick={() => { handleToolbarAction('formatBlock', 'h2'); setShowBasicBlocks(false); }}>Heading 2</div>
                    <div style={{ padding: '8px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }} onClick={() => { handleToolbarAction('formatBlock', 'h3'); setShowBasicBlocks(false); }}>Heading 3</div>
                    <div style={{ padding: '8px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }} onClick={() => { handleToolbarAction('insertUnorderedList'); setShowBasicBlocks(false); }}>Bulleted List</div>
                    <div style={{ padding: '8px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }} onClick={() => { handleToolbarAction('insertOrderedList'); setShowBasicBlocks(false); }}>Number List</div>
                </div>
            )}
        </div>
    );
};

export default CourseContentModal;





/*

// Description Textarea 
<div className={styles.descriptionContainer}>
<div className={styles.descriptionWrapper} style={{ position: 'relative', display: 'flex', flexDirection: 'column', width: '100%' }}>
    // Row above the text box: pencil/paper icon and Actions button, with relative parent for dropdown 
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, position: 'relative' }}>
        <img className="w-5 h-5" src="/icons/course/edit-3.png" alt="edit-icon" />
        <button
            style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#F7F8FA', border: '1px solid #E2E8F0', borderRadius: 8, padding: '6px 14px', fontWeight: 500, color: '#4A5568', cursor: 'pointer' }}
            onClick={() => setShowActionsDropdown(v => !v)}
        >
            <img src="/icons/chat/announcement-icon.png" alt="Actions" style={{ width: 18, height: 18 }} />
            Actions
        </button>
        {showActionsDropdown && (
            <div
                ref={actionsDropdownRef}
                style={{
                    position: 'absolute',
                    top: '100%',
                    left: 36, // aligns with Actions button (adjust if needed)
                    background: '#fff',
                    borderRadius: 12,
                    boxShadow: '0 4px 24px rgba(0,0,0,0.10)',
                    minWidth: 180,
                    zIndex: 3000,
                    padding: '8px 0',
                    border: '1px solid #E2E8F0',
                    marginTop: 8,
                }}
            >
                <div style={{ padding: '10px 20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }} onClick={() => setShowActionsDropdown(false)}><img src="/icons/ai-helper.png" alt="Ask AI" style={{ width: 18, height: 18 }} /> Ask AI</div>
                <div style={{ padding: '10px 20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }} onClick={() => setShowActionsDropdown(false)}><img src="/icons/chat/hashtag-icon.png" alt="Mention" style={{ width: 18, height: 18 }} /> Mention</div>
                <div style={{ padding: '10px 20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }} onClick={() => setShowActionsDropdown(false)}><img src="/icons/chat/cut.png" alt="Duplicate" style={{ width: 18, height: 18 }} /> Duplicate</div>
                <div style={{ padding: '10px 20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }} onClick={() => setShowActionsDropdown(false)}><img src="/icons/chat/group-icon.png" alt="Turn into" style={{ width: 18, height: 18 }} /> Turn into</div>
                <div style={{ padding: '10px 20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }} onClick={() => setShowActionsDropdown(false)}><img src="/icons/chat/document.png" alt="Delete" style={{ width: 18, height: 18 }} /> Delete</div>
                <div style={{ padding: '10px 20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }} onClick={() => setShowActionsDropdown(false)}><img src="/icons/add-content/text-bold.png" alt="Color" style={{ width: 18, height: 18 }} /> Color</div>
            </div>
        )}
    </div>
    <textarea
        className={styles.descriptionTextarea}
        placeholder="Write something here..."
        style={{
            minHeight: '100px',
            outline: 'none',
            background: 'white',
            borderRadius: 8,
            padding: 8,
            border: '1px solid #E2E8F0',
            cursor: 'text',
            marginBottom: 12,
        }}
        onChange={(e) => handleChange('description', e.target.value)}
        value={details.description}
    />
    <div style={{ width: '100%' }}>
        <div
            className={styles.aiWriter}
            onClick={() => setShowAITypeBox(true)}
            style={{ cursor: 'pointer', background: 'none', display: 'flex', alignItems: 'center', color: '#566FE8', fontWeight: 500 }}
        >
            <img className="inline-flex mr-2" src="/icons/course/ai-start.png" alt="ai-start" style={{ width: 20, height: 20, marginRight: 8 }} />
            <span>Start Writing with AI..</span>
        </div>
        {showAITypeBox && (
            <div
                ref={aiTypeBoxRef}
                className={styles.aiTypeBox}
                style={{
                    position: 'absolute',
                    left: 0,
                    top: '100%',
                    marginTop: 8,
                    background: '#fff',
                    borderRadius: 12,
                    boxShadow: '0 4px 24px rgba(0,0,0,0.10)',
                    minWidth: 220,
                    zIndex: 100,
                    padding: '8px 0',
                }}
            >
                <div className={styles.aiTypeOption} onClick={() => setShowAITypeBox(false)}>
                    <Document size="24" color="#23272E" style={{ marginRight: 12 }} />
                    <span className={styles.aiTypeText}>Essay</span>
                </div>
                <div className={styles.aiTypeOption} onClick={() => setShowAITypeBox(false)}>
                    <Task size="24" color="#23272E" style={{ marginRight: 12 }} />
                    <span className={styles.aiTypeText}>Outline</span>
                </div>
                <div className={styles.aiTypeOption} onClick={() => setShowAITypeBox(false)}>
                    <Book size="24" color="#23272E" style={{ marginRight: 12 }} />
                    <span className={styles.aiTypeText}>Case Study</span>
                </div>
                <div className={styles.aiTypeOption} onClick={() => setShowAITypeBox(false)}>
                    <DocumentText size="24" color="#23272E" style={{ marginRight: 12 }} />
                    <span className={styles.aiTypeText}>Article</span>
                </div>
            </div>
        )}
    </div>
    // {showFloatingToolbar && ( 
</div>
</div>
*/
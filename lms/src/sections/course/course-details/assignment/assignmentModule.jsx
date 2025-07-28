import React, { useState, useEffect, useRef } from 'react';
import styles from './modal.module.scss';
import BlockEditor from '../course-contentModal/BlockEditor';

const AssignmentModal = ({ isOpen, onClose, initialDetails, onSave, isCourseInfo, isViewMode }) => {
    const [details, setDetails] = useState(null);
    const [savedBlocks, setSavedBlocks] = useState(
        initialDetails.contents.length > 0 ? initialDetails.contents : null
    );
    useEffect(() => {
        setDetails(initialDetails);
        setSavedBlocks(initialDetails.contents.length > 0 ? initialDetails.contents : null);
    }, [initialDetails]);
    const [fields, setFields] = useState({
        title: '',
        dueTime: '',
        submitted: '',
        description: '',
        file: null,
    });
    const [edit, setEdit] = useState({
        title: false,
        dueTime: false,
        submitted: false,
        description: false,
    });
    const isCourseContent = isCourseInfo; // true if it is course info, false if it is course unit's content
    const blockEditorRef = useRef(null);
    const modalContentRef = useRef(null);

    const handleChange = (field, value) => {
        setDetails(prev => ({ ...prev, [field]: value }));
    };
    const getBadgeColor = (type) => {
        switch (type.toLowerCase()) {
          case 'assignment':
            return 'bg-sky-400';
          case 'course slides':
            return 'bg-indigo-500';
          case 'textbook':
            return 'bg-green-500';
          case 'course notes':
            return 'bg-yellow-500';
          case 'others':
            return 'bg-gray-400';
          default:
            return 'bg-gray-300';
        }
      };

    const formatDate = (dateStr) => {
        if (!dateStr) return 'No due time';
        const d = new Date(dateStr);
        return d.toLocaleString('en-US', {
          weekday: 'short', // Thu
          month: 'short',   // May
          day: 'numeric',   // 15
          hour: 'numeric',
          minute: '2-digit',
          hour12: true
        });
      };

    const handleChangeContent = (index, field, value) => {
        setDetails(prev => ({ ...prev, contents: [...prev.contents.slice(0, index), { [field]: value }, ...prev.contents.slice(index + 1)] }));
    };

    const handleSave = () => {
        const blocks = blockEditorRef.current.getBlocks();
        setSavedBlocks(blocks);
      
        const updatedDetails = {
          ...details,
          contents: blocks
        };
        onSave(updatedDetails);
        onClose();
    };
    
    const handleClose = () => {
        onClose();
    };

    if (!isOpen) {
        return null;
    }

    return (
        <div className={styles.modalBackdrop} onClick={handleClose}>
            <div
                className={styles.modalContent}
                ref={modalContentRef}
                onClick={e => e.stopPropagation()}
            >
                 <div className={styles.modalHeader}>
                    <h2>{isCourseInfo ? "All Assignments" : "Weekly Assignments"}</h2>
                    <button onClick={handleClose} className={styles.closeButton}>×</button>
                </div>
                <div className={styles.modalBody}>
                    {/* Title Input */}
                    <input
                        disabled={isViewMode}
                        type="text"
                        value={details.title}
                        onChange={(e) => handleChange('title', e.target.value)}
                        placeholder="Enter an assignment name"
                        className={styles.titleInput}
                    />
                    <div className="space-y-4">
                        {/* Due time */}
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2 min-w-[90px] text-gray-400 text-sm">
                            <img src="/icons/assignments/clock.png" className="w-4 h-4" />
                            <span>Due time</span>
                            </div>
                            <div>
                            <input
                                disabled={isViewMode}
                                type="datetime-local"
                                value={details.dueTime}
                                onChange={(e) => handleChange('dueTime', e.target.value)}
                                className="text-sm border border-gray-300 rounded px-2 py-1 text-gray-800 outline-none"
                            />
                            </div>
                        </div>

                        {/* Type */}
                        <div className="flex items-center gap-4 border-b border-gray-300 pb-5 mb-8">
                            <div className="flex items-center gap-2 min-w-[90px] text-gray-400 text-sm ">
                            <img src="/icons/assignments/document-text.png" className="w-4 h-4" />
                            <span>Type</span>
                            </div>
                            <div>
                            <span className={`px-3 py-1 text-xs rounded-full ${getBadgeColor(details.type)} text-white font-medium`}>
                                {details.type}
                            </span>
                            </div>
                        </div>
                    </div>
                    {/* Description Input */}
                    <div className="flex flex-col items-start relative">
                        {/* Description Textarea */}
                        <div className="flex items-start w-full mt-[-1.2rem] min-h-[20rem]">
                            <BlockEditor ref={blockEditorRef} initialBlocks={savedBlocks} readOnly={isViewMode} />
                        </div>
                    </div>
                    {/* File Upload */}
                    {/* <div className="mt-20"/> */}
                    {/* <FileUpload file={file} setFile={setFile}/> */}
                </div>
                {/* Publish Button */}
                <div className={styles.modalFooter}>
                    <button className={styles.publishButtonDraft} onClick={handleClose}>Cancle</button> 
                    <button className={styles.publishButton} onClick={handleSave}>Verify</button>
                </div>
            </div>
        </div>
    );
};

export default AssignmentModal;
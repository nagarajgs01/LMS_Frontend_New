import React, { useState, useEffect, useRef } from 'react';
import styles from './modal.module.scss';
import FileUpload from '../../../dashboard/new-content/create-content/file-upload';
import BlockEditor from '../course-contentModal/BlockEditor';


const AssignmentModal = ({ isOpen, onClose, initialDetails, onSave, isCourseInfo, ref }) => {
    const [details, setDetails] = useState(initialDetails);
    const [titleError, setTitleError] = useState("");
    const [dueTimeError, setDueTimeError] = useState("");
    const [savedBlocks, setSavedBlocks] = useState(
        initialDetails.contents.length > 0 ? initialDetails.contents : null
    );
    const [isGroup, setIsGroup] = useState(!!initialDetails?.isGroup);

    useEffect(() => {
        if (isOpen) {
            setDetails(initialDetails);
            setSavedBlocks(initialDetails.contents.length > 0 ? initialDetails.contents : null);
        }
    }, [isOpen, initialDetails]);

    const DOCUMENT_CATEGORIES = [
        "Homework",
        "Lab",
        "Project",
        "Others"
    ];
    const [selectedType, setSelectedType] = useState(details.type); // or initialize with 'assignment'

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
    const blockEditorRef = useRef(null);
    const modalContentRef = useRef(null);

    const handleChange = (field, value) => {
        setDetails(prev => ({ ...prev, [field]: value }));
    };


    const handleSave = () => {
        if (!details.title || details.title.trim() === '') {
            setTitleError("Title is required.");
            return;
        }

        if (!details.dueTime || details.dueTime.trim() === '') {
            setDueTimeError("Due time is required.");
            return;
        }

        setTitleError("");
        setDueTimeError("");

        // 🔹 Get blocks from BlockEditor
        const rawBlocks = (blockEditorRef.current?.getBlocks?.() || []);

        // 🔹 Ensure file blocks carry a proper name
        const blocks = rawBlocks.map((block) => {
            if (block.type !== "file") return block;

            const inferredName =
                block.name ||                    // already set?
                block.originalName ||            // alternative key, if any
                block.fileName ||                // alternative key, if any
                (block.content && block.content.name); // File object name

            return {
                ...block,
                name: inferredName || "Untitled File", // final fallback
            };
        });

        setSavedBlocks(blocks);

        const updatedDetails = {
            ...details,
            type: selectedType,
            contents: blocks,
            isGroup,
            status: details.status === "L" ? "E" : details.status || "N",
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
                    <h2>{isCourseInfo ? "All Assignments (should be changed weekly)" : "Weekly Assignments"}</h2>
                    <button onClick={handleClose} className={styles.closeButton}>×</button>
                </div>
                <div className={styles.modalBody}>
                    {/* Title Input */}
                    <input
                        type="text"
                        value={details ? details.title : ""}
                        onChange={(e) => {
                            handleChange('title', e.target.value);
                            if (titleError) setTitleError(""); // clear error while typing
                            if (dueTimeError) setDueTimeError("");
                        }}
                        placeholder="Enter an assignment name"
                        className={styles.titleInput}
                        disabled={isCourseInfo}
                    />
                    {titleError && (
                        <p className="text-red-500 text-sm mt-[-1.2rem] mb-[1.2rem]">{titleError}</p>
                    )}
                    <div className="space-y-4">
                        {/* Due time */}
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2 min-w-[90px] text-gray-400 text-sm">
                                <img src="/icons/assignments/clock.png" className="w-4 h-4" />
                                <span>Due time</span>
                            </div>
                            <div>
                                <input
                                    type="datetime-local"
                                    value={
                                        details.dueTime ||
                                        setDetails(prev => ({ ...prev, dueTime: new Date().toISOString().slice(0, 10) + "T23:59" }))
                                        // new Date().toISOString().slice(0, 10) + "T23:59"
                                    }
                                    onChange={(e) => handleChange('dueTime', e.target.value)}
                                    className="text-sm border border-gray-300 rounded px-2 py-1 text-gray-800 outline-none"
                                    disabled={isCourseInfo}
                                />
                            </div>
                        </div>

                        {dueTimeError && (
                            <p className="text-red-500 text-sm mt-[-1rem] mb-[1.2rem]">{dueTimeError}</p>
                        )}

                        {/* Type */}
                        {/* <div className="flex items-center gap-4 border-b border-gray-300 pb-5 mb-8">
                            <div className="flex items-center gap-2 min-w-[90px] text-gray-400 text-sm ">
                                <img src="/icons/assignments/document-text.png" className="w-4 h-4" />
                                <span>Type</span>
                            </div>
                            <div>
                                <span className="px-3 py-1 text-xs rounded-full bg-sky-400 text-white font-medium">
                                    {selectedType}
                                </span>
                            </div>
                        </div> */}
                        <div className="flex items-center gap-4 border-b border-gray-300 pb-5 mb-8">
                            <div className="flex items-center gap-2 min-w-[90px] text-gray-400 text-sm">
                                <img src="/icons/assignments/document-text.png" className="w-4 h-4" />
                                <span>Type</span>
                            </div>
                            <select
                                value={selectedType}
                                onChange={(e) => setSelectedType(e.target.value)}
                                className="px-3 py-2 text-sm rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-sky-400"
                                disabled={isCourseInfo}
                            >
                                {DOCUMENT_CATEGORIES.map((type) => (
                                    <option key={type} value={type}>
                                        {type.charAt(0).toUpperCase() + type.slice(1)}
                                    </option>
                                ))}
                            </select>


                        </div>


                    </div>
                    {/* Description Input */}
                    <div className="flex flex-col items-start relative">
                        {/* Description Textarea */}
                        <div className="flex items-start w-full mt-[-1.2rem] min-h-[20rem]">
                            <BlockEditor ref={blockEditorRef} initialBlocks={savedBlocks} disabled={isCourseInfo} isAssignment={true} assignmentType={selectedType} />
                        </div>
                    </div>
                    {/* File Upload */}
                    {/* <div className="mt-20"/> */}
                    {/* <FileUpload file={file} setFile={setFile}/> */}

                    <div className="flex items-center gap-2 min-w-[90px] text-gray-400 text-sm">
                        <label className="flex items-center gap-2 text-sm">
                            <input
                                type="checkbox"
                                checked={isGroup}
                                onChange={(e) => setIsGroup(e.target.checked)}
                                disabled={isCourseInfo}
                            />
                            Group assignment
                        </label>
                    </div>


                </div>
                {/* Publish Button */}
                <div className={styles.modalFooter}>
                    {!isCourseInfo && <button className={styles.publishButtonDraft} onClick={handleClose}>Cancel</button>}
                    {!isCourseInfo && <button className={styles.publishButton} onClick={handleSave}>Save</button>}
                </div>
            </div>
        </div>
    );
};

export default AssignmentModal;
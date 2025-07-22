import React, { useState, useEffect, useRef } from 'react';
import styles from './modal.module.scss';
import FileUpload from '../../../dashboard/new-content/create-content/file-upload';
import BlockEditor from './BlockEditor';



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
    const modalContentRef = useRef(null);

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
                        {/* Description Textarea */}
                        <div className="flex items-start w-full mt-[-1.2rem]">
                            <BlockEditor ref={textareaRef} />
                        </div>
                    </div>
                    {/* File Upload */}
                    <div className="mt-20"/>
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

export default CourseContentModal;
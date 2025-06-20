import React, { useState, useEffect, useRef } from 'react';
import styles from './modal.module.scss';
import { DocumentText, Video, Clock } from 'iconsax-react';

const CourseContentModal = ({ isOpen, onClose, initialDetails, onSave }) => {
    const [details, setDetails] = useState(initialDetails);
    const textareaRef = useRef(null);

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

    const handleSave = () => {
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
            <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                 <div className={styles.modalHeader}>
                    <h2>Course Content</h2>
                    <button onClick={handleClose} className={styles.closeButton}>×</button>
                </div>
                <div className={styles.modalBody}>
                    <input
                        type="text"
                        value={details.title}
                        onChange={(e) => handleChange('title', e.target.value)}
                        placeholder="Enter a course title"
                        className={styles.titleInput}
                    />
                     <div className={styles.detailRow}>
                        <span><Clock size="24" color="#4A5568"/> Release time</span>
                        <span className={styles.detailValue}>Empty <img src="/icons/course/arrow-right.png" alt="arrow"/></span>
                    </div>
                    <div className={styles.detailRow}>
                        <span><DocumentText size="24" color="#4A5568"/> File</span>
                        <span className={styles.detailValue}>Empty <img src="/icons/course/arrow-right.png" alt="arrow"/></span>
                    </div>
                    <div className={styles.detailRow}>
                        <span><Video size="24" color="#4A5568"/> Video</span>
                        <span className={styles.detailValue}>Empty <img src="/icons/course/arrow-right.png" alt="arrow"/></span>
                    </div>

                    <div className={styles.descriptionContainer}>
                        <div className={styles.descriptionWrapper}>
                            <img className="w-5 h-5" src="/icons/course/edit-3.png" alt="edit-icon" />
                            <textarea
                                ref={textareaRef}
                                value={details.description}
                                onChange={(e) => handleChange('description', e.target.value)}
                                className={styles.descriptionTextarea}
                                placeholder="Write something here..."
                            />
                        </div>
                        <div className={styles.aiWriter}>
                            <img className="inline-flex mr-2" src="/icons/course/ai-start.png" alt="ai-start" />
                            <span>Start Writing With AI..</span>
                        </div>
                    </div>
                </div>
                <div className={styles.modalFooter}>
                    <button className={styles.publishButtonDraft} onClick={handleSave}>Publish</button>
                    <button className={styles.publishButton} onClick={handleSave}>Publish</button>
                </div>
            </div>
        </div>
    );
};

export default CourseContentModal; 
import React, { useState, useEffect, useRef } from 'react';
import styles from './modal.module.scss';
// import BlockEditor from '../course-contentModal/BlockEditor';
import AssignmentBlockEditor from './assignmentBlockEditor';
// import { getBadgeColor } from '../../add-content/assignment/assignment_CRUD_utils';

const AssignmentModalStudent = ({ isOpen, onClose, initialDetails, onSave, isCourseInfo, isViewMode }) => {
    const [details, setDetails] = useState(initialDetails);
    const [savedBlocks, setSavedBlocks] = useState(
        initialDetails.contents.length > 0 ? initialDetails.contents : null
    );
    // useEffect(() => {
    //     setDetails(initialDetails);
    //     setSavedBlocks(initialDetails.contents.length > 0 ? initialDetails.contents : null);
    // }, [initialDetails]);
    useEffect(() => {
        if (isOpen) {
            setDetails(initialDetails);
            setSavedBlocks(initialDetails.contents.length > 0 ? initialDetails.contents : null);
        }
    }, [isOpen, initialDetails]);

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
                className={styles.modalContentStudent}
                ref={modalContentRef}
                onClick={e => e.stopPropagation()}
            >
                 {/* <div className={styles.modalHeader}>
                    <h2>Sumbit Assignment</h2>
                    <button onClick={handleClose} className={styles.closeButton}>×</button>
                </div> */}
                <div className={styles.modalStudentBody}>
                    <h2 className="text-xl font-semibold mb-1">Submit Assignment</h2>
                    <p className="text-gray-500 text-md mb-4">
                        Upload a PDF containing your responses to the assignment
                    </p>

                    {/* <p className="text-[rgba(45,55,72,1)] text-md mb-3">
                        Your instructor has provided a PDF to help you complete your assignment.
                    </p> */}

                    {/* Description Input */}
                    <div className="flex flex-col items-start relative">
                        {/* Description Textarea */}
                        <div className="flex items-start w-full mt-[-5.2rem] min-h-[0rem]">
                            <AssignmentBlockEditor ref={blockEditorRef} initialBlocks={savedBlocks} readOnly={false} isAssignment={true} assignmentType={details.type} />
                        </div>
                    </div>
                </div>
                {/* Publish Button */}
                <div className={styles.modalFooterStudent}>
                    <button className={styles.publishButtonDraft} onClick={handleClose}>Cancel</button> 
                    <button className={styles.publishButton} onClick={handleSave}>Submit</button>
                </div>
            </div>
        </div>
    );
};

export default AssignmentModalStudent;
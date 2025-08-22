import React, { useState, useEffect, useRef } from 'react';
import styles from './modal.module.scss';
// import BlockEditor from '../course-contentModal/BlockEditor';
import AssignmentBlockEditor from './assignmentBlockEditor';
// import { getBadgeColor } from '../../add-content/assignment/assignment_CRUD_utils';
import { getAssignmentSubmission, getContentsBySubmissionId, deleteAssignmentSubmission, addAssignmentSubmission, handleAssignmentSubmissionContentUpload } from './assignment_submission_CRUD_utils';
import { useAuth } from '../../../../contexts/AuthContext';
const AssignmentModalStudent = ({ isOpen, onClose, initialDetails, onSave, isCourseInfo, isViewMode, courseId }) => {
    const [details, setDetails] = useState(initialDetails);
    const [savedBlocks, setSavedBlocks] = useState(null);
    const [submissionId, setSubmissionId] = useState(null);
    const { user } = useAuth();
    // useEffect(() => {
    //     setDetails(initialDetails);
    //     setSavedBlocks(initialDetails.contents.length > 0 ? initialDetails.contents : null);
    // }, [initialDetails]);
    useEffect(() => {
        if (isOpen) {
            setInitialDetails();
        }
    }, [isOpen, initialDetails]);

    const setInitialDetails = async () => {
        const rawDetails = await getAssignmentSubmission(initialDetails.id, user.id, user.accessToken);
        console.log("rawDetails", rawDetails);
        setSubmissionId(rawDetails?.[0]?.id || null);
        if (rawDetails?.[0]?.id) {
            const contents = await getContentsBySubmissionId(rawDetails?.[0]?.id, user.accessToken);
            console.log("received contents", contents);
            setSavedBlocks(contents);
        } else {
            setSavedBlocks(null);
        }
        setDetails(rawDetails);
        // setSavedBlocks(rawDetails.contents.length > 0 ? rawDetails.contents : null);
    }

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

    const handleSave = async () => {
        const blocks = blockEditorRef.current.getBlocks();
        setSavedBlocks(blocks);
      
        const updatedDetails = {
          ...details,
          contents: blocks
        };
        
        if (submissionId) {
            // delete the submission
            await deleteAssignmentSubmission(submissionId, user.id, details.id, user.accessToken);
        } 

        // create the submission
        const newSubmission = await addAssignmentSubmission(updatedDetails, user.id, initialDetails.id, user.accessToken);
        setSubmissionId(newSubmission.submissionId);
        console.log("newSubmission", newSubmission, newSubmission.submissionId);
        if (newSubmission.submissionId) {
            console.log("blocks", blocks);
            console.log("initialDetails", initialDetails);
            console.log("courseId", courseId);
            await handleAssignmentSubmissionContentUpload(courseId, newSubmission.submissionId, blocks, user.id, user.accessToken);
        }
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
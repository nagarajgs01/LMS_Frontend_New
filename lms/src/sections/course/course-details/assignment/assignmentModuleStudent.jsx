import React, { useState, useEffect, useRef } from 'react';
import styles from './modal.module.scss';
// import BlockEditor from '../course-contentModal/BlockEditor';
import AssignmentBlockEditor from './assignmentBlockEditor';
// import { getBadgeColor } from '../../add-content/assignment/assignment_CRUD_utils';
import {
    getAssignmentSubmission,
    addAssignmentSubmission,
    getAssignmentById,
    handleAssignmentSubmissionContentUpload,
    sendSubmissionEmail,
    isGroupFromMeta,
} from './assignment_submission_CRUD_utils';
import { normalizeCourseContentItems } from '../../add-content/course_CRUD_utils';
import { useAuth } from '../../../../contexts/AuthContext';
//This is for LaTeX support
import { MathJax, MathJaxContext } from "better-react-mathjax";


const AssignmentModalStudent = ({ isOpen, onClose, initialDetails, onSave, isCourseInfo, isViewMode, courseId, isGroup = false }) => {
    const [details, setDetails] = useState(initialDetails);
    const [savedBlocks, setSavedBlocks] = useState(null);
    const [submissionId, setSubmissionId] = useState(null);

    const [writtenResponse, setWrittenResponse] = useState("");

    const { user } = useAuth();
    // useEffect(() => {
    //     setDetails(initialDetails);
    //     setSavedBlocks(initialDetails.contents.length > 0 ? initialDetails.contents : null);
    // }, [initialDetails]);
    useEffect(() => {
        if (isOpen) {
            setInitialDetails();
            setSavedBlocks(null);
            setTimeout(() => blockEditorRef.current?.clearBlocks?.(), 0);
        }
    }, [isOpen, initialDetails]);

    const setInitialDetails = async () => {
        await getAssignmentSubmission(initialDetails.id, user.id, user.accessToken).catch(() => { });
        setDetails(initialDetails);
        setSubmissionId(null);
        setSavedBlocks(null);
        setTimeout(() => blockEditorRef.current?.clearBlocks?.(), 0);
    };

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
    const isCourseContent = isCourseInfo;
    const blockEditorRef = useRef(null);
    const modalContentRef = useRef(null);

    const handleSave = async () => {
        // Code added by Raj to disable empty submissions
        if (!blockEditorRef.current?.getBlocks) {
            console.warn("AssignmentBlockEditor ref is missing getBlocks()");
            alert("Editor is not ready yet. Please try again.");
            return;
        }

        const blocks = blockEditorRef.current.getBlocks() || [];

        const hasFile = blocks.some((b) => {
            if (!b) return false;
            const t = (b.type || "").toLowerCase();
            const c = b.content;
    
            const isFileType = t === "file";
            const isFileObject = c instanceof File || c instanceof Blob;
    
            return isFileType || isFileObject;
        });

        const hasText = (writtenResponse || "").trim().length > 0;

        if (!hasFile && !hasText) {
            alert("Please attach a file or type your solution before submitting.");
            return;
        }
        // END of new code

        const confirm = window.confirm("Are you sure you want to submit this assignment?");
        if (!confirm) return;

        try {
            const blocks = blockEditorRef.current.getBlocks();
            setSavedBlocks(blocks);

            const updatedDetails = {
                ...details,
                contents: blocks,
                studentComment: writtenResponse,
            };

            //if (submissionId) {
            //try {
            //await deleteAssignmentSubmission(submissionId, user.accessToken);
            //} catch (e) {
            // console.warn("delete old submission failed:", e);
            //}
            //}

            const meta = await getAssignmentById(Number(initialDetails.id), user.accessToken).catch(() => null);
            const groupFlag = isGroupFromMeta(meta);


            const newSubmission = await addAssignmentSubmission(
                updatedDetails,
                user.id,
                initialDetails.id,
                user.accessToken,
                { isGroup: groupFlag }
            );
            const newId = newSubmission?.submissionId;

            if (!newId) {
                alert("Submit failed: cannot create submission.");
                return;
            }
            setSubmissionId(newId);

            const result = await handleAssignmentSubmissionContentUpload(
                courseId,
                newId,
                blocks,
                user.id,
                user.accessToken
            );

            if (result.fail === 0) {
                let emailOk = true;
                try {
                    await sendSubmissionEmail(newId, user.accessToken);
                } catch (e) {
                    emailOk = false;
                    console.warn("sendSubmissionEmail error:", e);
                }

                alert(emailOk
                    ? "Upload succeeded. Confirmation email sent."
                    : "Upload succeeded, but sending email failed.");

                onSave?.(updatedDetails, { submissionId: newId });
                onClose?.();
            } else if (result.ok > 0) {
                alert(`Upload partially failed: ${result.ok}/${result.total} succeeded, ${result.fail} failed.`);
            } else {
                alert("Upload failed.");
            }
        } catch (e) {
            console.error("submit error:", e);
            alert(`Submit failed. ${e?.message || ""}`);
        }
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

                    {/* Student written response (supports LaTeX) */}
                    <MathJaxContext
                        version={3}
                        config={{
                            tex: {
                                inlineMath: [["$", "$"], ["\\(", "\\)"]],
                                displayMath: [["$$", "$$"], ["\\[", "\\]"]],
                            },
                            chtml: {
                                displayAlign: "left",
                                linebreaks: { automatic: true },
                            },
                        }}
                    >
                        <div className="flex flex-col gap-3 mb-4">
                            {/* Label line */}
                            <div className="flex items-center gap-2 mt-2">
                                <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                    Written response (supports LATEX)
                                </span>
                                <div className="flex-1 border-b border-gray-200"></div>
                            </div>

                            {/* Editable Textarea */}
                            <textarea
                                value={writtenResponse}
                                onChange={(e) => setWrittenResponse(e.target.value)}
                                rows={5}
                                className="w-full outline-none text-sm resize-none bg-white border border-gray-300 rounded-xl p-4 shadow"
                                placeholder="Type your answer here... Supports $LaTeX$"
                            />

                            {/* Preview label */}
                            <div className="flex items-center gap-2 mt-2">
                                <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                    Preview (Rendered LaTeX)
                                </span>
                                <div className="flex-1 border-b border-gray-200"></div>
                            </div>

                            {/* LaTeX Preview */}
                            <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl text-sm whitespace-pre-wrap break-words min-h-20 max-h-50 overflow-y-auto overflow-x-auto">
                                <MathJax dynamic>{writtenResponse}</MathJax>
                            </div>
                        </div>
                    </MathJaxContext>


                    {/* <p className="text-[rgba(45,55,72,1)] text-md mb-3">
                        Your instructor has provided a PDF to help you complete your assignment.
                    </p> */}

                    {/* Files / Attachments section */}
                    <div className="mt-4">
                        {/* Label line to match LaTeX styling */}
                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                Attach files
                            </span>
                            <div className="flex-1 border-b border-gray-200"></div>
                        </div>

                        {/* Full width, adaptive height container for the block editor */}
                        <div className="w-full min-h-[220px]">
                            <AssignmentBlockEditor
                                ref={blockEditorRef}
                                initialBlocks={savedBlocks}
                                readOnly={false}
                                isAssignment={true}
                                assignmentType={details.type}
                            />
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
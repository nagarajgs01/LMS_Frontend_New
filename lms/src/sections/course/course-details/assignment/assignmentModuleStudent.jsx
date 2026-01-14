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
import { useTranslation } from "react-i18next"; // used for multi-language


const AssignmentModalStudent = ({ isOpen, onClose, initialDetails, onSave, isCourseInfo, isViewMode, courseId, isGroup = false }) => {
    const [details, setDetails] = useState(initialDetails);
    const [savedBlocks, setSavedBlocks] = useState(null);
    const [submissionId, setSubmissionId] = useState(null);
    const { user } = useAuth();

    const { t } = useTranslation("course");  // for multi-language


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
        const confirm = window.confirm(t("assignmentStudentModal.confirmSubmit"));
        if (!confirm) return;

        try {
            const blocks = blockEditorRef.current.getBlocks();
            setSavedBlocks(blocks);

            const updatedDetails = {
                ...details,
                contents: blocks,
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
                alert(t("assignmentStudentModal.submitFailedNoSubmission"));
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

                alert(
                    emailOk
                        ? t("assignmentStudentModal.uploadSuccessEmailOk")
                        : t("assignmentStudentModal.uploadSuccessEmailFailed")
                );

                onSave?.(updatedDetails, { submissionId: newId });
                onClose?.();
            } else if (result.ok > 0) {
                alert(
                    t("assignmentStudentModal.uploadPartialFailed", {
                        ok: result.ok,
                        total: result.total,
                        fail: result.fail,
                    })
                );
            } else {
                alert(t("assignmentStudentModal.uploadFailed"));
            }
        } catch (e) {
            console.error("submit error:", e);
            alert(
                t("assignmentStudentModal.submitFailedGeneric", {
                    error: e?.message || "",
                })
            );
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
                    <h2 className="text-xl font-semibold mb-1">
                        {t("assignmentStudentModal.title")}
                    </h2>
                    <p className="text-gray-500 text-md mb-4">
                        {t("assignmentStudentModal.subtitle")}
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
                    <button className={styles.publishButtonDraft} onClick={handleClose}>
                        {t("assignmentStudentModal.cancelButton")}
                    </button>
                    <button className={styles.publishButton} onClick={handleSave}>
                        {t("assignmentStudentModal.submitButton")}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AssignmentModalStudent;
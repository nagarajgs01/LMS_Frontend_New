import React, { useState, useEffect, useRef } from 'react';
import styles from './modal.module.scss';
import BlockEditor from '../course-contentModal/BlockEditor';
import { getBadgeColor } from '../../add-content/assignment/assignment_CRUD_utils';
import { useAuth } from '../../../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getAssignmentSubmission } from './assignment_submission_CRUD_utils';
import { ASSIGNMENT_TYPES } from '../../add-content/assignment/assignment_CRUD_utils';

const AssignmentModal = ({
    isOpen,
    onClose,
    initialDetails,
    onSave,
    isCourseInfo,
    isViewMode,
    courseId,
    onOpenStudent, //open submission popup
}) => {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [details, setDetails] = useState(initialDetails);
    const [savedBlocks, setSavedBlocks] = useState(
        initialDetails?.contents?.length > 0 ? initialDetails.contents : null
    );
    const [hasSubmitted, setHasSubmitted] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        setDetails(initialDetails);
        setSavedBlocks(initialDetails?.contents?.length > 0 ? initialDetails.contents : null);

        if (user?.level === 'STUDENT' && initialDetails?.id) {
            (async () => {
                try {
                    const res = await getAssignmentSubmission(
                        initialDetails.id,
                        user.id,
                        user.accessToken
                    );
                    setHasSubmitted(Array.isArray(res) && res.length > 0);
                } catch (e) {
                    console.warn('check submission failed:', e);
                    setHasSubmitted(false);
                }
            })();
        } else {
            setHasSubmitted(false);
        }
    }, [isOpen, initialDetails, user]);

    const blockEditorRef = useRef(null);
    const modalContentRef = useRef(null);

    const handleChange = (field, value) => {
        setDetails(prev => ({ ...prev, [field]: value }));
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return 'No due time';
        const d = new Date(dateStr);
        return d.toLocaleString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    };

    const handleSave = () => {
        const blocks = blockEditorRef.current.getBlocks();
        setSavedBlocks(blocks);
        const updatedDetails = { ...details, contents: blocks };
        onSave(updatedDetails);
        onClose();
    };

    const handleClose = () => onClose();

    const handleDownloadAll = () => {
        const files = (savedBlocks ?? details?.contents ?? []).filter(b => {
            const t = (b?.type || '').toLowerCase();
            const name = b?.name || '';
            const mime = (b?.mime || '').toLowerCase();
            return (
                t === 'file' ||
                ASSIGNMENT_TYPES.includes(b.type) ||
                mime === 'application/pdf' ||
                /\.pdf$/i.test(name)
            );
        });

        if (!files.length) {
            alert('No files to download yet.');
            return;
        }

        files.forEach(f => {
            const name = f.name || 'file.pdf';
            const blob = f.content instanceof Blob
                ? f.content
                : new Blob([`placeholder for ${name}`], { type: 'application/octet-stream' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = name;
            a.click();
            URL.revokeObjectURL(url);
        });
    };

    const handleDetail = () => {
        const blocks = (savedBlocks ?? details?.contents ?? initialDetails?.contents ?? []);
        const files = blocks.filter(b => {
            const t = (b?.type || '').toLowerCase();
            const name = b?.name || '';
            const mime = (b?.mime || '').toLowerCase();
            return (
                t === 'file' ||
                ASSIGNMENT_TYPES.includes(b.type) ||
                mime === 'application/pdf' ||
                /\.pdf$/i.test(name)
            );
        });

        navigate(`/course/${courseId}/assignment/${initialDetails?.id ?? details?.id}/submission`, {
            state: {
                title: details?.title ?? initialDetails?.title ?? 'Assignment',
                files,
            },
        });
    };

    const handleSubmitOrResubmit = () => {
        if (typeof onOpenStudent === 'function') onOpenStudent();
    };

    if (!isOpen) return null;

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
                    {/* Title */}
                    <input
                        disabled={isViewMode}
                        type="text"
                        value={details?.title || ''}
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
                                    value={details?.dueTime || ''}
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
                                <span className={`px-3 py-1 text-xs rounded-full ${getBadgeColor(details?.type)} text-white font-medium`}>
                                    {details?.type}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Description/Blocks */}
                    <div className="flex flex-col items-start relative">
                        <div className="flex items-start w-full mt-[-1.2rem] min-h-[20rem]">
                            <BlockEditor
                                ref={blockEditorRef}
                                initialBlocks={savedBlocks}
                                readOnly={isViewMode}
                                isAssignment={true}
                                assignmentType={details?.type}
                            />
                        </div>
                    </div>
                </div>

                {/* Student footer: Download/Detail/Submit|Resubmit */}
                {user?.level === 'STUDENT' && (
                    <div className={styles.modalFooter}>
                        <button className={styles.publishButtonDraft} onClick={handleDownloadAll}>
                            Download
                        </button>
                        <div className="flex-1" />
                        <button className={styles.publishButtonDraft} onClick={handleDetail}>
                            Detail
                        </button>
                        <button className={styles.publishButton} onClick={handleSubmitOrResubmit}>
                            {hasSubmitted ? 'Resubmit' : 'Submit'}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AssignmentModal;

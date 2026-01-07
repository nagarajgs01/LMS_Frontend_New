import React, { useState, useEffect, useRef } from 'react';
import styles from './modal.module.scss';
import BlockEditor from '../course-contentModal/BlockEditor';
import { getBadgeColor, ASSIGNMENT_TYPES } from '../../add-content/assignment/assignment_CRUD_utils';
import { useAuth } from '../../../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import fetchFileById from "./../../../../utils/getFileUsingFileId.js";

import {
    getAssignmentSubmission,
    getContentsBySubmissionId,
} from './assignment_submission_CRUD_utils';
import { normalizeCourseContentItems } from '../../add-content/course_CRUD_utils';


const AssignmentModal = ({
    isOpen,
    onClose,
    initialDetails,
    onSave,
    isCourseInfo,
    isViewMode,
    courseId,
    onOpenStudent,
}) => {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [details, setDetails] = useState(initialDetails || { title: '', contents: [] });
    const [savedBlocks, setSavedBlocks] = useState(
        initialDetails?.contents?.length ? initialDetails.contents : null
    );
    const [hasSubmitted, setHasSubmitted] = useState(false);

    const [submissionStatus, setSubmissionStatus] = useState(null); // "graded", "submitted", etc.


    // Added by Raj to make the submittion section hide if submission is not required, default to true, after API is ready (Get data from DB)
    const submissionRequired = initialDetails?.submissionRequired ?? true;

    console.log("STUDENT MODAL initialDetails:", initialDetails);
    console.log("STUDENT MODAL submissionRequired:", submissionRequired);


    useEffect(() => {
        if (!isOpen) return;

        setDetails(initialDetails || { title: '', contents: [] });
        setSavedBlocks(initialDetails?.contents?.length ? initialDetails.contents : null);

        if (submissionRequired && user?.level === 'STUDENT' && initialDetails?.id) {
            (async () => {
                try {
                    const res = await getAssignmentSubmission(
                        initialDetails.id,
                        user.id,
                        user.accessToken
                    );

                    const has = Array.isArray(res) && res.length > 0;
                    const graded = Array.isArray(res) && res.some(s => s.status === 'graded');

                    setHasSubmitted(has);
                    setSubmissionStatus(graded ? 'graded' : null);   // ← SAME LOGIC
                } catch (e) {
                    console.warn('check submission failed:', e);
                    setHasSubmitted(false);
                    setSubmissionStatus(null);
                }
            })();
        } else {
            setHasSubmitted(false);
            setSubmissionStatus(null);
        }
    }, [isOpen, initialDetails, user, submissionRequired]);


    const blockEditorRef = useRef(null);
    const modalContentRef = useRef(null);

    const handleChange = (field, value) =>
        setDetails((prev) => ({ ...prev, [field]: value }));

    const handleSave = () => {
        const blocks = blockEditorRef.current?.getBlocks?.() ?? [];
        setSavedBlocks(blocks);
        const updated = { ...details, contents: blocks };
        onSave?.(updated);
        onClose?.();
    };

    const handleClose = () => onClose?.();

    const handleDownloadAll = async () => {
        try {
            const fileTypeList = ASSIGNMENT_TYPES.map((x) => (x || '').toLowerCase());
            const files = (savedBlocks ?? []).filter((b) => {
                const t = (b?.type || '').toLowerCase();
                return t === 'file' || fileTypeList.includes(t);
            });

            if (!files.length) {
                alert('No files to download.');
                return;
            }

            const user = JSON.parse(localStorage.getItem("user"));
            const token = user?.accessToken;
            if (!token) {
                alert("No token found. Please log in again.");
                return;
            }

            // download sequentially to avoid memory spikes
            for (const f of files) {
                const cacheKey = `file_${f.fileId}`;
                let blobUrl, fileName, contentType;

                // Check localStorage first
                const cached = localStorage.getItem(cacheKey);
                if (cached) {
                    const cachedData = JSON.parse(cached);
                    blobUrl = cachedData.blobUrl;
                    fileName = cachedData.fileName;
                    contentType = cachedData.contentType;
                    console.log(`Using cached file: ${fileName}`);
                } else {
                    // Fetch file only if not cached
                    console.log(`Fetching from server: ${f.name}`);
                    const fileData = await fetchFileById(f.fileId, token);
                    if (!fileData) {
                        console.warn(`Failed to fetch ${f.name}`);
                        continue;
                    }
                    const { blob, fileName: fName, contentType: cType } = fileData;
                    fileName = fName;
                    contentType = cType;

                    blobUrl = URL.createObjectURL(blob);
                    localStorage.setItem(
                        cacheKey,
                        JSON.stringify({ blobUrl, fileName, contentType })
                    );
                }

                // Trigger download
                const a = document.createElement("a");
                a.href = blobUrl;
                a.download = fileName || "download";
                a.click();

                // cleanup after delay
                setTimeout(() => URL.revokeObjectURL(blobUrl), 2 * 60 * 1000);
            }

            console.log("All files processed for download.");
        } catch (err) {
            console.error("Error in handleDownloadAll:", err);
            alert("Failed to download some files. Check console for details.");
        }
    };


    const handleDetail = async () => {
        try {
            const fileTypeList = ASSIGNMENT_TYPES.map((x) => (x || '').toLowerCase());
            const isFileLike = (t = '') => {
                const x = (t || '').toLowerCase();
                return x === 'file' || fileTypeList.includes(x);
            };

            if (user?.level === 'STUDENT') {

                let filesToPreview = [];
                const submissions = await getAssignmentSubmission(
                    initialDetails.id,
                    user.id,
                    user.accessToken
                );
                const latest =
                    (Array.isArray(submissions) ? [...submissions] : [])
                        .sort(
                            (a, b) =>
                                new Date(a.updatedAt || a.createdAt || 0) -
                                new Date(b.updatedAt || b.createdAt || 0)
                        )
                        .pop() || null;

                if (latest?.id) {
                    const raw = await getContentsBySubmissionId(latest.id, user.accessToken);
                    const normalized = await normalizeCourseContentItems(raw, user.accessToken, false);
                    filesToPreview = (normalized || [])
                        .filter((b) => isFileLike(b?.type))
                        .map((b, i) => ({
                            id: b.id ?? `f${i}`,
                            name: b.name || `file-${i + 1}`,
                            content: b.content ?? b.blob ?? b.url ?? b.src ?? null,
                            mime: b.mime || '',
                            type: b.type || 'file',
                        }));
                }

                navigate(`/course/${courseId}/assignment/${initialDetails.id}/submission`, {
                    state: {
                        title: initialDetails?.title || 'Assignment',
                        files: filesToPreview,
                    },
                });
            } else {
                navigate(
                    `/course/${courseId}/assignment/${initialDetails.id}/submission/teacher`,
                    {
                        state: {
                            title: initialDetails?.title || 'Assignment',

                        },
                    }
                );
            }

        } catch (err) {
            console.error('open detail failed:', err);
            alert('Failed to open detail.');
        }
    };


    const handleSubmitOrResubmit = () => {
        onOpenStudent?.();
    };

    if (!isOpen) return null;

    return (
        <div className={styles.modalBackdrop} onClick={handleClose}>
            <div
                className={styles.modalContent}
                ref={modalContentRef}
                onClick={(e) => e.stopPropagation()}
            >
                <div className={styles.modalHeader}>
                    <h2>{isCourseInfo ? 'All Assignments' : 'Weekly Assignments'}</h2>
                    <button onClick={handleClose} className={styles.closeButton}>
                        ×
                    </button>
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

                    {/* meta + editor */}
                    <div className="space-y-4">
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

                        <div className="flex items-center gap-4 border-b border-gray-300 pb-5 mb-8">
                            <div className="flex items-center gap-2 min-w-[90px] text-gray-400 text-sm">
                                <img src="/icons/assignments/document-text.png" className="w-4 h-4" />
                                <span>Type</span>
                            </div>
                            <div>
                                <span
                                    className={`px-3 py-1 text-xs rounded-full ${getBadgeColor(
                                        details?.type
                                    )} text-white font-medium`}
                                >
                                    {details?.type}
                                </span>
                            </div>
                        </div>
                    </div>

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

                <div className={styles.modalFooter}>
                    <button className={styles.publishButtonDraft} onClick={handleDownloadAll}>
                        Download
                    </button>

                    <div className="flex-1" />

                    <button className={styles.publishButtonDraft} onClick={handleDetail}>
                        Detail
                    </button>

                    {user?.level === 'STUDENT' && submissionRequired && submissionStatus !== 'graded' && (
                        <button className={styles.publishButton} onClick={handleSubmitOrResubmit}>
                            {hasSubmitted ? 'Resubmit' : 'Submit'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AssignmentModal;


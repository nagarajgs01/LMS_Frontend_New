import React, { useState, useEffect, useRef } from 'react';
import styles from './modal.module.scss';
import { v4 as uuidv4 } from 'uuid';
import FileUpload from '../../../dashboard/new-content/create-content/file-upload';
import BlockEditor from './BlockEditor';
import { useTranslation } from "react-i18next"; //for Multi-language



const CourseContentModal = ({ isOpen, onClose, initialDetails, onSave, isCourseInfo, ref }) => {
    const [details, setDetails] = useState(null);
    const [titleError, setTitleError] = useState("");

    const { t } = useTranslation("course"); //for translation

    const [savedBlocks, setSavedBlocks] = useState(
        initialDetails.contents.length > 0 ? initialDetails.contents : [{ id: uuidv4(), type: 'text', content: '<div><br></div>' }]
    );
    useEffect(() => {
        if (isOpen) {
            setDetails(initialDetails);
            setSavedBlocks(initialDetails.contents.length > 0 ? initialDetails.contents : [{ id: uuidv4(), type: 'text', content: '<div><br></div>' }]);
        }
    }, [isOpen, initialDetails]);
    const isCourseContent = isCourseInfo; // true if it is course info, false if it is course unit's content
    // const hasContents = Array.isArray(details.contents) && details.contents.length > 0;
    // const description = hasContents ? details.contents[0].description : details.description;
    // const [file, setFile] = useState(null);
    const blockEditorRef = useRef(null);
    // useEffect(() => {
    //     const hasContents = Array.isArray(details.contents) && details.contents.length > 0;
    //     const initialFile = hasContents ? details.contents[0].file : null;
    //     setFile(initialFile);
    //   }, [details]);
    // const handleChangeContentFn = hasContents
    // ? (e) => handleChangeContent(0, 'description', e.target.value)
    // : (e) => handleChange('description', e.target.value);

    // const handleChangeFn = hasContents
    // ? (e) => handleChange('description', e.target.value)
    // : (e) => handleChange('title', e.target.value);

    const modalContentRef = useRef(null);

    // useEffect(() => {
    //     setDetails(initialDetails);
    // }, [initialDetails]);

    // const resize = () => {
    //     const el = blockEditorRef.current;
    //     if (el) {
    //         el.style.height = "auto";
    //         el.style.height = `${el.scrollHeight}px`;
    //     }
    // };

    // useEffect(() => {
    //     if (isOpen) {
    //         resize();
    //     }
    // }, [isOpen, details?.description]);

    const handleChange = (field, value) => {
        setDetails(prev => ({ ...prev, [field]: value }));
    };


    const handleChangeContent = (index, field, value) => {
        setDetails(prev => ({
            ...prev,
            contents: [
                ...prev.contents.slice(0, index),
                { ...(prev.contents?.[index] || {}), [field]: value },
                ...prev.contents.slice(index + 1)
            ]
        }));
    };

    const handleSave = () => {
        if (!details.name || details.name.trim() === '') {
            setTitleError(t("courseContentModal.nameRequired"));
            return;
        }

        setTitleError("");

        const blocks = blockEditorRef.current.getBlocks();
        setSavedBlocks(blocks);

        const updatedDetails = {
            ...details,
            contents: blocks,
            status: details.status === "L" ? "E" : details.status
        };

        onSave(updatedDetails);
        onClose();
    };

    const handleClose = () => {
        setTitleError("");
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
                    <h2>
                        {isCourseContent ? t("courseContentModal.courseSummaryTitle") : t("courseContentModal.weeklySummaryTitle")}
                    </h2>

                    <button onClick={handleClose} className={styles.closeButton}>×</button>
                </div>
                <div className={styles.modalBody}>
                    {/* Title Input */}
                    <input
                        type="text"
                        value={details ? details.name : ""}
                        onChange={(e) => {
                            handleChange('name', e.target.value);
                            if (titleError) setTitleError("");
                        }}
                        // onChange={(e) => {
                        //     handleChange('name', e.target.value);
                        //     if (titleError) setTitleError(""); // clear error while typing
                        // }}
                        placeholder={
                            isCourseContent
                                ? t("courseContentModal.courseNamePlaceholder")
                                : t("courseContentModal.untitledPagePlaceholder")
                        }

                        className={styles.titleInput}
                    />
                    {titleError && (
                        <p className="text-red-500 text-sm mt-[-1.2rem] mb-[1.2rem]">{titleError}</p>
                    )}
                    {/* Description Input */}
                    <div className="flex flex-col items-start relative">
                        {/* Description Textarea */}
                        <div className="flex items-start w-full mt-[-1.2rem] min-h-[20rem]">
                            <BlockEditor ref={blockEditorRef} initialBlocks={savedBlocks} />
                        </div>
                    </div>
                    {/* File Upload */}
                    {/* <div className="mt-20"/> */}
                    {/* <FileUpload file={file} setFile={setFile}/> */}
                </div>
                {/* Publish Button */}
                <div className={styles.modalFooter}>
                    <button className={styles.publishButtonDraft} onClick={handleClose}>
                        {t("courseContentModal.cancel")}
                    </button>
                    <button className={styles.publishButton} onClick={handleSave}>
                        {t("courseContentModal.save")}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CourseContentModal;
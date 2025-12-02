import React, { useState, useRef, useEffect } from "react";
import styles from "../course-contentModal/modal.module.scss";

const QuizAttachmentModal = ({ isOpen, onClose, onSave, initialFiles = [] }) => {
    const [files, setFiles] = useState(initialFiles);
    const inputRef = useRef(null);

    useEffect(() => {
        if (isOpen) {
            setFiles(initialFiles || []);
        }
    }, [isOpen, initialFiles]);

    if (!isOpen) return null;

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const dropped = Array.from(e.dataTransfer.files || []);
        if (!dropped.length) return;
        setFiles((prev) => [...prev, ...dropped]);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleFileChange = (e) => {
        const picked = Array.from(e.target.files || []);
        if (!picked.length) return;
        setFiles((prev) => [...prev, ...picked]);
    };

    const handleRemove = (idx) => {
        setFiles((prev) => prev.filter((_, i) => i !== idx));
    };

    const handleSubmit = () => {
        onSave?.(files);
        onClose?.();
    };

    const handleBackdropClick = () => {
        onClose?.();
    };

    return (
        <div className={styles.modalBackdrop} onClick={handleBackdropClick}>
            <div
                className={styles.modalContentStudent}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="p-6">
                    <h2 className="text-xl font-semibold mb-1">Submit Assignment</h2>
                    <p className="text-gray-500 text-md mb-4">
                        Upload a PDF containing your responses to the assignment
                    </p>

                    {/* drag and drop file upload */}
                    <div
                        className="border-2 border-dashed rounded-xl flex flex-col items-center justify-center py-10 px-4 text-center cursor-pointer"
                        style={{ borderColor: "#CBD5E0" }}
                        onDrop={handleDrop}
                        onDragOver={handleDragOver}
                        onClick={() => inputRef.current?.click()}
                    >
                        <img
                            src="/icons/add-content/directbox-send.png"
                            alt="upload"
                            className="w-8 h-8 mb-3 opacity-60"
                        />
                        <p className="text-gray-500 mb-1">
                            Drag and drop files here or{" "}
                            <span className="text-blue-500 underline">Choose</span> file to upload
                        </p>
                        <p className="text-xs text-gray-400">PDF is preferred</p>
                        <input
                            ref={inputRef}
                            type="file"
                            className="hidden"
                            multiple
                            onChange={handleFileChange}
                        />
                    </div>

                    {/* selected file list */}
                    {files.length > 0 && (
                        <div className="mt-4 text-sm">
                            <div className="font-medium mb-2 text-gray-700">Selected files</div>
                            <ul className="space-y-1 max-h-40 overflow-auto pr-1">
                                {files.map((f, idx) => (
                                    <li
                                        key={idx}
                                        className="flex items-center justify-between px-3 py-1 rounded bg-gray-50"
                                    >
                                        <span className="truncate max-w-[220px]">{f.name}</span>
                                        <button
                                            className="text-xs text-red-500 hover:underline"
                                            onClick={() => handleRemove(idx)}
                                        >
                                            Remove
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>

                <div className={styles.modalFooterStudent}>
                    <button className={styles.publishButtonDraft} onClick={onClose}>
                        Cancel
                    </button>
                    <button className={styles.publishButton} onClick={handleSubmit}>
                        Submit
                    </button>
                </div>
            </div>
        </div>
    );
};

export default QuizAttachmentModal;

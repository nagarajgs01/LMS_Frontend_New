import React from "react";
import styles from "./FileDisplay.module.scss";
import { FileView } from "@/types/file";
import { V2ApiClient8083 } from "@/apis/v2-api-client-8083";

interface FileDisplayProps {
    file: FileView;
}

export const FileDisplay: React.FC<FileDisplayProps> = ({
    file,
}) => {
    const isPdf = file.filename?.toLowerCase().endsWith(".pdf");

    const getTrimmedFileName = (name?: string, maxLength = 35) => {
        if (!name) return "Unnamed file";

        if (name.length <= maxLength) return name;

        const extIndex = name.lastIndexOf(".");
        const ext = extIndex !== -1 ? name.slice(extIndex) : "";
        const base = extIndex !== -1 ? name.slice(0, extIndex) : name;

        const trimmedBase = base.slice(0, maxLength - ext.length - 3);

        return `${trimmedBase}...${ext}`;
    };

    const handleOpenOrDownload = async () => {
        try {
            const blob = await V2ApiClient8083.get(
                "/v2/assignments/download/assignmentFile",
                {
                    params: { fileId: file.id },
                    responseType: "blob",
                }
            );

            const url = URL.createObjectURL(blob);

            if (isPdf) {
                window.open(url, "_blank");
            } else {
                const link = document.createElement("a");
                link.href = url;
                link.download = file.filename ?? "file";
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            }

            setTimeout(() => URL.revokeObjectURL(url), 2000);
        } catch (error) {
            console.error("Download failed", error);
        }
    };

    return (
        <div
            className={styles.row}
            onClick={handleOpenOrDownload}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleOpenOrDownload();
                }
            }}
        >
            <div className={styles.leftSection}>
                <span className={styles.badge}>WEEKLY CONTENT</span>
                <span
                    className={styles.fileName}
                    title={file.filename}
                >
                    {getTrimmedFileName(file.filename, 35)}
                </span>
            </div>

            <button
                className={styles.downloadButton}
                onClick={(e) => {
                    e.stopPropagation();
                    handleOpenOrDownload();
                }}
            >
                <svg
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                    />
                </svg>
            </button>
        </div>
    );
};
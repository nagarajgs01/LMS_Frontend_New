import React from "react";
import { useTranslation } from "react-i18next";
import styles from "./FileBlock.module.scss";
import { FileView } from "@/types/file";
import { getFileIcon } from "@/utils/file-utils";

interface FileBlockProps {
  block: FileView;
  disabled?: boolean;

  onOpen?: (file: FileView) => void;
  onRetry?: (file: FileView) => void;
  onDelete?: (file: FileView) => void;
}

export const FileBlock: React.FC<FileBlockProps> = ({
  block,
  disabled = false,
  onOpen,
  onRetry,
  onDelete,
}) => {
  const { t } = useTranslation("course");

  const filename = block?.filename ?? "";
  const ext = filename.split(".").pop()?.toUpperCase() || "";
  const fileSizeBytes = block?.fileSize ?? 0;
  const fileSize = `${(fileSizeBytes / (1024 * 1024)).toFixed(1)} MB`;

  const displayName =
    filename.length > 30 ? `${filename.slice(0, 30)}...` : filename || "Unnamed file";

  const isUploading = block?.uploadStatus === "uploading";
  const isError = block?.uploadStatus === "error";

  // ✅ 修复：补上 handleOpen
  const handleOpen = React.useCallback(() => {
    if (isUploading || isError) return;
    onOpen?.(block);
  }, [block, isUploading, isError, onOpen]);

  return (
    <div
      className={`${styles.fileBlock} ${isUploading ? styles.uploading : ""} ${isError ? styles.error : ""
        }`}
      onClick={() => {
        // 点击整块区域：只要可打开就打开
        handleOpen();
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleOpen();
        }
      }}
    >
      <img src={getFileIcon(ext)} alt={ext} className={styles.fileIcon} />

      <div className={styles.fileInfo}>
        <span className={styles.fileName}>{displayName}</span>
        <span className={styles.fileSize}>{fileSize}</span>

        {isUploading && (
          <div className={styles.uploadProgress}>
            <div className={styles.progressBar}>
              <div
                className={styles.progressFill}
                style={{ width: `${block?.uploadProgress || 0}%` }}
              />
            </div>
            <span className={styles.progressText}>{block?.uploadProgress || 0}%</span>
          </div>
        )}

        {isError && block?.errorMessage && (
          <span className={styles.errorMessage}>{block.errorMessage}</span>
        )}
      </div>

      <div className={styles.fileActions}>
        {isError && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRetry?.(block);
            }}
            className={styles.retryButton}
            title={t("blockEditor.retryUploadTitle") || "Retry"}
          >
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          </button>
        )}

        {/* Download button — visible in readonly mode when onOpen is available */}
        {disabled && onOpen && !isUploading && !isError && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpen(block);
            }}
            className={styles.downloadButton}
            title={t("blockEditor.downloadFileTitle") || "Download"}
          >
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
          </button>
        )}

        {!disabled && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete?.(block);
            }}
            className={styles.deleteButton}
            title={t("blockEditor.deleteFileTitle")}
            disabled={isUploading}
          >
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};

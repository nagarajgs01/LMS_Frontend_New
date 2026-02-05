import React from "react";
import { useTranslation } from "react-i18next";
import styles from "./FileUploadBox.module.scss";
import { FileView } from "@/types/file";

interface FileUploadBoxProps {
  onUploadStart?: (fileInfo: FileView) => void;
  onUploadSucceed?: (tempId: number, uploadedFileId: number) => void;
  onUploadError?: (tempId: number, error: Error) => void;

  uploadFunction: (file: File, abortSignal: AbortSignal) => Promise<number>;
}

const FileUploadBox: React.FC<FileUploadBoxProps> = ({
  onUploadStart,
  onUploadSucceed,
  onUploadError,
  uploadFunction,
}) => {
  const abortControllerRef = React.useRef<AbortController | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const { t } = useTranslation("course");

  React.useEffect(() => {
    abortControllerRef.current = new AbortController();
    return () => abortControllerRef.current?.abort();
  }, []);

  const handleChooseClick = () => fileInputRef.current?.click();

  const handleFiles = (files: FileList) => {
    if (files.length === 0) return;

    const file = files[0];

    const tempId = -Date.now();

    const fileInfo: FileView = {
      id: tempId,
      filename: file.name,
      mimeType: file.type,
      fileSize: file.size,
      updatedAt: new Date(),
      uploadStatus: "uploading",
      uploadProgress: 0,
    };

    onUploadStart?.(fileInfo);

    if (!abortControllerRef.current) abortControllerRef.current = new AbortController();
    const signal = abortControllerRef.current.signal;

    uploadFunction(file, signal)
      .then((uploadedFileId) => {
        onUploadSucceed?.(tempId, uploadedFileId);
      })
      .catch((reason) => {
        const err = reason instanceof Error ? reason : new Error(String(reason));
        onUploadError?.(tempId, err);
      });
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(e.target.files);
      e.target.value = "";
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
      e.dataTransfer.clearData();
    }
  };

  const getUploadAreaClass = () => {
    const base = styles.uploadArea;
    return isDragging ? `${base} ${styles.uploadAreaDragging}` : base;
  };

  return (
    <div>
      <div
        className={getUploadAreaClass()}
        onClick={handleChooseClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        role="button"
        tabIndex={0}
      >
        <div className={styles.uploadAreaContent}>
          <img
            className={styles.uploadIcon}
            src="/icons/add-content/directbox-send.png"
            alt="Upload icon"
          />
          <p className={styles.promptText}>
            {t("fileUploadBox.prompt")}{" "}
            <span className={styles.chooseLink}>{t("fileUploadBox.choose")}</span>{" "}
            {t("fileUploadBox.toUpload")}
          </p>
          <p className={styles.dragDropText}>
            {t("fileUploadBox.dragDrop") || "or drag and drop"}
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          className={styles.fileInput}
          multiple={false}
          onChange={handleFileInputChange}
        />
      </div>
    </div>
  );
};

export default FileUploadBox;

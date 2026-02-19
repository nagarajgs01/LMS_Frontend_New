import React from "react";
import FileUploadBox from "./FileUploadBox";
import styles from "./index.module.scss";
import { FileBlock } from "./FileBlock";
import { FileView } from "@/types/file";

interface FileSectionProps {
  files: FileView[];

  uploadFunction: (file: File, abortSignal: AbortSignal) => Promise<number>;

  onUploaded: (file: FileView) => void;

  onDelete?: (file: FileView) => void;

  onOpen?: (file: FileView) => void;

  disabled?: boolean;
}

export const FileSection: React.FC<FileSectionProps> = ({
  files,
  uploadFunction,
  onUploaded,
  onDelete,
  onOpen,
  disabled = false,
}) => {
  const [fileInfo, setFileInfo] = React.useState<FileView[]>(() =>
    Array.isArray(files) ? [...files] : []
  );  

  React.useEffect(() => {
    setFileInfo(Array.isArray(files) ? [...files] : []);
  }, [files]);  

  const onUploadStart = (file: FileView) => {
    setFileInfo((prev) => [...prev, file]);
  };

  const onUploadSucceed = (tempId: number, uploadedFileId: number) => {
    let uploaded: FileView | null = null;

    setFileInfo((prev) =>
      prev.map((f) => {
        if (f.id !== tempId) return f;

        uploaded = {
          ...f,
          id: uploadedFileId,
          uploadStatus: "success",
          uploadProgress: 100,
          errorMessage: undefined,
        };
        return uploaded!;
      })
    );

    if (uploaded) onUploaded(uploaded);
  };

  const onUploadError = (tempId: number, error: Error) => {
    setFileInfo((prev) =>
      prev.map((f) =>
        f.id === tempId ? { ...f, uploadStatus: "error", errorMessage: error.message } : f
      )
    );
  };

  return (
    <>
      {!disabled && (
        <div className={styles.uploadArea}>
          <FileUploadBox
            uploadFunction={uploadFunction}
            onUploadStart={onUploadStart}
            onUploadSucceed={onUploadSucceed}
            onUploadError={onUploadError}
          />
        </div>
      )}

      <div className={styles.fileList}>
        {fileInfo.map((fileBlock) => (
          <FileBlock
            key={fileBlock.id}
            block={fileBlock}
            disabled={disabled}
            onOpen={onOpen}
            onDelete={(file) => {
              setFileInfo((prev) => prev.filter((f) => f.id !== file.id));
              onDelete?.(file);
            }}
          />
        ))}
      </div>
    </>
  );
};

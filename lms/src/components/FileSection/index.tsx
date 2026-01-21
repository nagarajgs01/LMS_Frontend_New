import React from 'react';
import FileUploadBox from "./FileUploadBox";
import styles from './index.module.scss';
import {FileBlock} from "./FileBlock";
import {FileInfo} from "@/types";

/**
 * FileSection Component
 * Displays a file upload box and a list of uploaded files
 * @param {FileInfo[]} files - Initial list of files to display
 * @param {(file: File, abortSignal: AbortSignal) => Promise<string>} uploadFunction - Function to handle file uploads, returns file ID
 * @param {(file: FileInfo) => void} onUploaded - Callback when a file upload succeeds
 */
interface FileSectionProps {
  files: FileInfo[];
  uploadFunction: (file: File, abortSignal: AbortSignal) => Promise<string>;
  onUploaded: (file: FileInfo) => void;
}

export const FileSection: React.FC<FileSectionProps> = ({
                                                          files,
                                                          uploadFunction,
                                                          onUploaded,
                                                        }) => {
  const [fileInfo, setFileInfo] = React.useState<FileInfo[]>([...files]);
  
  /**
   * Called when a file upload starts
   * Updates the file status to 'uploading' and sets progress to 0
   */
  const onUploadStart = (file: FileInfo): void => {
    setFileInfo(prev => [...prev, {
      ...file,
      uploadStatus: 'uploading',
      uploadProgress: 0
    }]);
  }
  
  /**
   * Called when a file upload succeeds
   * Updates the file status to 'success', replaces temporary ID with actual file ID
   */
  const onUploadSucceed = (tempId: string, uploadedFileId: string): void => {
    setFileInfo(prev => {
      return prev.map(file => {
        if (file.id === tempId) {
          const updatedFile: FileInfo = {
            ...file,
            id: uploadedFileId,
            uploadStatus: 'success',
            uploadProgress: 100
          };
          
          onUploaded(updatedFile);
          
          return updatedFile;
        }
        return file;
      });
    });
  }
  
  /**
   * Called when a file upload fails
   * Updates the file status to 'error' and stores the error message
   */
  const onUploadError = (tempId: string, error: Error): void => {
    setFileInfo(prev => prev.map(file => {
      if (file.id === tempId) {
        return {
          ...file,
          uploadStatus: 'error',
          errorMessage: error.message
        };
      }
      return file;
    }));
  }
  
  return (
    <React.Fragment>
      <div className={styles.uploadArea}>
        <FileUploadBox
          uploadFunction={uploadFunction}
          onUploadStart={onUploadStart}
          onUploadSucceed={onUploadSucceed}
          onUploadError={onUploadError}
        />
      </div>
      
      <div className={styles.fileList}>
        {fileInfo.map((fileBlock) => (
          <FileBlock key={fileBlock.id} block={fileBlock}/>
        ))}
      </div>
    </React.Fragment>
  );
};
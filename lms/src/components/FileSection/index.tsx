import React from 'react';
import FileUploadBox from "./FileUploadBox";
import styles from './index.module.scss';
import {FileBlock} from "./FileBlock";
import {FileInfo} from "@/types";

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
  
  const onUploadStart = (file: FileInfo): void => {
    setFileInfo(prev => [...prev, {
      ...file,
      uploadStatus: 'uploading',
      uploadProgress: 0
    }]);
  }
  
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
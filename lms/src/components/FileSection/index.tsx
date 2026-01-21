import React from 'react';
import FileUploadBox from "./FileUploadBox";
import styles from './styles.module.scss';
import FileBlock from "./FileBlock";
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
    setFileInfo(prev => [...prev, file]);
  }
  
  const onUploadSucceed = (tempId: string, uploadedFileId: string): void => {
    setFileInfo(prev => prev.map(file => {
      if (file.id === tempId) {
        return {
          ...file,
          id: uploadedFileId
        };
      }
      return file;
    }));
    
    const uploadedFile = fileInfo.find(f => f.id === tempId);
    if (uploadedFile) {
      onUploaded({
        ...uploadedFile,
        id: uploadedFileId
      });
    }
  }
  
  const onUploadError = (tempId: string): void => {
    setFileInfo(prev => prev.filter(file => file.id !== tempId));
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
        {fileInfo.map((fileBlock, index) => (
          <FileBlock
            block={fileBlock}
            index={index}
          />
        ))}
      </div>
    </React.Fragment>
  );
};
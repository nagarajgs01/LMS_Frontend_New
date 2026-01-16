import React from 'react';
import FileUploadBox from "@/components/FileUploadBox";
import styles from './styles.module.scss';
import FileBlock from "../FileBlock";

const FileSection: React.FC = () => {
  const uploadFunction = async (file: File, abortSignal: AbortSignal): Promise<void> => {
  
  }
  
  const onUploadStart = (id: string): void => {
  
  }
  
  const onUploadSucceed = (id: string): void => {
  
  }
  
  const onUploadError = (id: string): void => {
  
  }
  
  const fileBlocks = [];
  
  return (
    <div className={styles.fileSection}>
      <div className={styles.uploadArea}>
        <FileUploadBox
          uploadFunction={uploadFunction}
          onUploadStart={onUploadStart}
          onUploadSucceed={onUploadSucceed}
          onUploadError={onUploadError}
        />
      </div>
      
      <div className={styles.fileList}>
        {fileBlocks.map((fileBlock) => (
          <FileBlock
            block={fileBlock}
            index={fileBlock.blockIndex!}
          />
        ))}
      </div>
    </div>
  );
};

export default FileSection;
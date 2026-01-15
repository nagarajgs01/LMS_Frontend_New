import React from 'react';
import FileUploadBox from "@/components/FileUploadBox";
import styles from './FileSection.module.scss';
import FileBlock
  from "@/pages/CourseEditPage/components/AssignmentEditModal/components/BlockEditor/components/FileBlock";

interface FileSectionProps {
  blocks: any[];
  setBlocks: (blocks: any[]) => void;
  isAssignment?: boolean;
  blockRefs?: React.RefObject<Record<string, HTMLElement>>;
  adjustHeight?: (id: string) => void;
  onFileDelete?: (id: string) => void;
  onFileTypeChange?: (index: number, type: string) => void;
  disabled?: boolean;
}

const FileSection: React.FC<FileSectionProps> = ({
                                                   blocks,
                                                   setBlocks,
                                                   isAssignment,
                                                   blockRefs,
                                                   adjustHeight,
                                                   onFileDelete,
                                                   onFileTypeChange,
                                                   disabled
                                                 }) => {
  const fileBlocks = blocks.filter(block =>
    block.type === 'file' || block.type === 'image'
  );
  
  if (fileBlocks.length === 0) {
    return null;
  }
  
  return (
    <div className={styles.fileSection}>
      <div className={styles.uploadArea}>
        <FileUploadBox
          blocks={blocks}
          setBlocks={setBlocks}
          isAssignment={isAssignment}
          blockRefs={blockRefs}
          adjustHeight={adjustHeight}
        />
      </div>
      
      <div className={styles.fileList}>
        {fileBlocks.map((fileBlock) => (
          <FileBlock
            key={fileBlock.id}
            block={fileBlock}
            index={fileBlock.blockIndex!}
            isAssignment={isAssignment}
            disabled={disabled}
            onDelete={onFileDelete}
            onTypeChange={onFileTypeChange}
          />
        ))}
      </div>
    </div>
  );
};

export default FileSection;
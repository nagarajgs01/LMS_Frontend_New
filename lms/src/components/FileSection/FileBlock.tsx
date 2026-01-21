import React from 'react';
import {useTranslation} from 'react-i18next';
import styles from './FileBlock.module.scss';
import {FileInfo} from "@/types";
import {getFileIcon} from "@/utils/file-utils";

interface FileBlockProps {
  block: FileInfo;
}

export const FileBlock: React.FC<FileBlockProps> = ({
                                                      block
                                                    }) => {
  const {t} = useTranslation("course");
  
  const ext = block.name?.split('.').pop()?.toUpperCase() || '';
  const fileSize = `${(block.size / 1024).toFixed(1)} MB`;
  
  const handleFileOpen = () => {
  
  };
  
  return (
    <div
      className={styles.fileBlock}
      onClick={handleFileOpen}
    >
      <img
        src={getFileIcon(ext)}
        alt={ext}
        className={styles.fileIcon}
      />
      <div className={styles.fileInfo}>
        <span className={styles.fileName}>
          {block.name && block.name.length > 30
            ? `${block.name.slice(0, 30)}...`
            : block.name}
        </span>
        <span className={styles.fileSize}>
          {fileSize}
        </span>
      </div>
      <div className={styles.fileActions}>
        <button
          onClick={() => {
          }}
          className={styles.deleteButton}
          title={t("blockEditor.deleteFileTitle")}
          disabled={true}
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
      </div>
    </div>
  );
};
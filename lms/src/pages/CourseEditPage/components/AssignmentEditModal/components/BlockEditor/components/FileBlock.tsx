import React, {useState} from 'react';
import axios from 'axios';
import {useTranslation} from 'react-i18next';
import {useAuth} from '@/contexts/AuthContext';
import {ASSIGNMENT_TYPES} from '@/sections/course/add-content/assignment/assignment_CRUD_utils';
import styles from './FileBlock.module.scss';
import {FILE_TYPES} from "@/sections/course/add-content/course_CRUD_utils";

interface FileBlockProps {
  block: any;
  index: number;
  isAssignment?: boolean;
  disabled?: boolean;
  onDelete: (id: string) => void;
  onTypeChange: (index: number, type: string) => void;
}

const VITE_COURSE_API_DOMAIN = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;
const VITE_ASSIGNMENT_API_DOMAIN = import.meta.env.VITE_ASSIGNMENT_API_DOMAIN_NAME;

const FileBlock: React.FC<FileBlockProps> = ({
                                               block,
                                               index,
                                               isAssignment,
                                               disabled,
                                               onDelete,
                                               onTypeChange
                                             }) => {
  const {t} = useTranslation("course");
  const {user} = useAuth();
  const [isDeleting, setIsDeleting] = useState(false);
  
  const getIcon = (type: string) => {
    const lowerType = type.toLowerCase();
    switch (lowerType) {
      case "pdf":
        return "/icons/add-content/pdf.png";
      case "doc":
      case "docx":
        return "/icons/add-content/doc.png";
      case "ppt":
      case "pptx":
        return "/icons/add-content/ppt.png";
      default:
        return "/icons/add-content/directbox-send.png";
    }
  };
  
  const ext = block.name?.split('.').pop()?.toUpperCase() || '';
  const fileSize = typeof block.size === "string" && block.size.endsWith("MB")
    ? block.size
    : `${(Number(block.size) / 1024).toFixed(1)} MB`;
  
  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const confirmDelete = window.confirm(
      t("blockEditor.confirmDeleteFile", {name: block.name})
    );
    
    if (!confirmDelete) return;
    
    setIsDeleting(true);
    try {
      if (block.id && block.fileId) {
        if (isAssignment) {
          await axios.delete(
            `${VITE_ASSIGNMENT_API_DOMAIN}/assignmentContentItem/delete/${block.id}`,
            {headers: {token: user?.accessToken}}
          );
        } else {
          await axios.delete(
            `${VITE_COURSE_API_DOMAIN}/courseContentItem/delete/${block.id}`,
            {headers: {token: user?.accessToken}}
          );
        }
        
        if (block.fileId) {
          await axios.delete(
            `${VITE_COURSE_API_DOMAIN}/diskFiles/delete/${block.fileId}`,
            {headers: {token: user?.accessToken}}
          );
        }
      }
      
      onDelete(block.id);
    } catch (error) {
      console.error("Error deleting file:", error);
      alert(t("blockEditor.deleteFileFailed"));
    } finally {
      setIsDeleting(false);
    }
  };
  
  const handleFileOpen = () => {
    if (block.content instanceof Blob) {
      const url = URL.createObjectURL(block.content);
      const a = document.createElement("a");
      a.href = url;
      a.download = block.name || "download";
      a.click();
      URL.revokeObjectURL(url);
    }
  };
  
  const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    e.stopPropagation();
    onTypeChange(index, e.target.value);
  };
  
  return (
    <div
      className={styles.fileBlock}
      onClick={handleFileOpen}
      data-testid="file-block"
    >
      <img
        src={getIcon(ext)}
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
        <select
          className={styles.typeSelector}
          value={block.type}
          onClick={(e) => e.stopPropagation()}
          onChange={handleTypeChange}
          disabled={disabled}
        >
          {(isAssignment ? ASSIGNMENT_TYPES : FILE_TYPES).map((type: string) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        {!disabled && (
          <button
            onClick={handleDelete}
            className={styles.deleteButton}
            title={t("blockEditor.deleteFileTitle")}
            disabled={isDeleting}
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

export default FileBlock;
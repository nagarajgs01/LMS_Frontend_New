import React, {useState, useEffect, useRef, forwardRef} from 'react';
import styles from './styles.module.scss';
import {useTranslation} from "react-i18next";
import BlockEditor from "./components/BlockEditor";
import {AssignmentDetail, AssignmentBlock} from "@/pages/CourseEditPage/types";

interface AssignmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialDetails: AssignmentDetail;
  onSave: (details: AssignmentDetail) => void;
}

const DOCUMENT_CATEGORIES = ["Homework", "Lab", "Project", "Others"];

const AssignmentEditModal = forwardRef<HTMLDivElement, AssignmentModalProps>(({
                                                                                isOpen,
                                                                                onClose,
                                                                                initialDetails,
                                                                                onSave
                                                                              }, ref) => {
  const {t} = useTranslation("course");
  
  const [details, setDetails] = useState<AssignmentDetail>(initialDetails);
  const [titleError, setTitleError] = useState<string>("");
  const [dueTimeError, setDueTimeError] = useState<string>("");
  const [savedBlocks, setSavedBlocks] = useState<AssignmentBlock[] | null>(
    initialDetails.contents.length > 0 ? initialDetails.contents : null
  );
  const [isGroup, setIsGroup] = useState<boolean>(!!initialDetails?.isGroup);
  const [selectedType, setSelectedType] = useState<string>(details.type);
  
  useEffect(() => {
    if (isOpen) {
      setDetails(initialDetails);
      setSavedBlocks(initialDetails.contents.length > 0 ? initialDetails.contents : null);
      setIsGroup(!!initialDetails?.isGroup);
      setSelectedType(initialDetails.type);
      setTitleError("");
      setDueTimeError("");
    }
  }, [isOpen, initialDetails]);
  
  const handleChange = (field: keyof AssignmentDetail, value: string) => {
    setDetails(prev => ({...prev, [field]: value}));
  };
  
  const handleSave = () => {
    if (!details.title || details.title.trim() === '') {
      setTitleError(t("assignmentModal.titleRequired"));
      return;
    }
    
    if (!details.dueTime || details.dueTime.trim() === '') {
      setDueTimeError(t("assignmentModal.dueTimeRequired"));
      return;
    }
    
    setTitleError("");
    setDueTimeError("");
    
    const rawBlocks = [];
    
    const blocks = rawBlocks.map((block: AssignmentBlock) => {
      if (block.type !== "file") return block;
      
      const inferredName =
        block.name ||
        block.originalName ||
        block.fileName ||
        (block.content && block.content.name);
      return {
        ...block,
        name: inferredName || "Untitled File",
      };
    });
    
    setSavedBlocks(blocks);
    
    const updatedDetails: AssignmentDetail = {
      ...details,
      type: selectedType,
      contents: blocks,
      isGroup,
    };
    
    onSave(updatedDetails);
    onClose();
  };
  
  if (!isOpen) {
    return null;
  }
  
  return (
    <div className={styles.modalBackdrop} onClick={onClose}>
      <div
        className={styles.modalContent}
        ref={ref}
        onClick={e => e.stopPropagation()}
      >
        <div className={styles.modalHeader}>
          <h2>
            {t("assignmentModal.sectionTitleWeekly")}
          </h2>
          <button onClick={onClose} className={styles.closeButton}>×</button>
        </div>
        <div className={styles.modalBody}>
          <div className={styles.titleContainer}>
            <input
              type="text"
              value={details ? details.title : ""}
              onChange={(e) => {
                handleChange('title', e.target.value);
                if (titleError) setTitleError("");
              }}
              placeholder={t("assignmentModal.titlePlaceholder")}
              className={styles.titleInput}
            />
            {titleError && (
              <p className={styles.errorMessage}>{titleError}</p>
            )}
          </div>
          
          <div className={styles.formSection}>
            <div className={styles.formRow}>
              <div className={styles.formLabel}>
                <img src="/icons/assignments/clock.png" className={styles.labelIcon} alt="clock"/>
                <span>{t("assignmentModal.dueTimeLabel")}</span>
              </div>
              <div>
                <input
                  type="datetime-local"
                  value={details.dueTime || new Date().toISOString().slice(0, 10) + "T23:59"}
                  onChange={(e) => {
                    handleChange('dueTime', e.target.value);
                    if (dueTimeError) setDueTimeError("");
                  }}
                  className={styles.datetimeInput}
                />
              </div>
            </div>
            
            {dueTimeError && (
              <p className={styles.errorMessage}>{dueTimeError}</p>
            )}
            
            <div className={styles.formRow}>
              <div className={styles.formLabel}>
                <img src="/icons/assignments/document-text.png" className={styles.labelIcon} alt="document"/>
                <span>{t("assignmentModal.typeLabel")}</span>
              </div>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className={styles.typeSelect}
              >
                {DOCUMENT_CATEGORIES.map((type) => (
                  <option key={type} value={type}>
                    {t(`assignmentModal.categories.${type.toLowerCase()}`)}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          <div className={styles.editorContainer}>
            <div className={styles.editorWrapper}>
              <BlockEditor
                initialBlocks={savedBlocks}
                isAssignment={true}
                assignmentType={selectedType}
              />
            </div>
          </div>
          
          <div className={styles.checkboxContainer}>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={isGroup}
                onChange={(e) => setIsGroup(e.target.checked)}
                className={styles.checkboxInput}
              />
              {t("assignmentModal.groupAssignment")}
            </label>
          </div>
        </div>
        
        <div className={styles.modalFooter}>
          <button className={styles.cancelButton} onClick={onClose}>
            {t("assignmentModal.cancelButton")}
          </button>
          <button className={styles.saveButton} onClick={handleSave}>
            {t("assignmentModal.saveButton")}
          </button>
        </div>
      </div>
    </div>
  );
});

export default AssignmentEditModal;
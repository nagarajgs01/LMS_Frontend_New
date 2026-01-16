import React from 'react';
import styles from './styles.module.scss';
import {useTranslation} from "react-i18next";
import {useCourseUnitsStore} from "@/pages/CourseEditPage/store/useCourseUnitsStore";
import RichTextEditor from "@/components/RichTextEditor";
import FileSection from "./components/FileSection";

const DOCUMENT_CATEGORIES = ["Homework", "Lab", "Project", "Others"];

const AssignmentEditModal: React.FC = (() => {
  const {t} = useTranslation("course");
  
  const s = useCourseUnitsStore();
  
  if (!s.isAssignmentModalOpen) return null;
  
  return (
    <div className={styles.modalBackdrop} onClick={s.closeAssignmentEditModal}>
      <div
        className={styles.modalContent}
        onClick={e => e.stopPropagation()}
      >
        <div className={styles.modalHeader}>
          <h2>
            {t("assignmentModal.sectionTitleWeekly")}
          </h2>
          <button onClick={s.closeAssignmentEditModal} className={styles.closeButton}>×</button>
        </div>
        <div className={styles.modalBody}>
          <div className={styles.titleContainer}>
            <input
              type="text"
              value={s.assignmentModalDetail.title}
              onChange={(e) => {
                s.setAssignmentDetail({title: e.target.value});
              }}
              placeholder={t("assignmentModal.titlePlaceholder")}
              className={styles.titleInput}
            />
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
                  value={s.assignmentModalDetail.dueTime || new Date().toISOString().slice(0, 10) + "T23:59"}
                  onChange={(e) => {
                    s.setAssignmentDetail({dueTime: e.target.value});
                  }}
                  className={styles.datetimeInput}
                />
              </div>
            </div>
            
            <div className={styles.formRow}>
              <div className={styles.formLabel}>
                <img src="/icons/assignments/document-text.png" className={styles.labelIcon} alt="document"/>
                <span>{t("assignmentModal.typeLabel")}</span>
              </div>
              <select
                value={s.assignmentModalDetail.type}
                onChange={(e) => {
                  s.setAssignmentDetail({type: e.target.value});
                }}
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
              <div className={styles.editorContainer}>
                <RichTextEditor
                  content={""}
                  placeholder={t("blockEditor.placeholder")}
                  onChange={(content: string) => console.log(content)}
                />
                
                <FileSection/>
              </div>
            </div>
          </div>
          
          <div className={styles.checkboxContainer}>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={s.assignmentModalDetail.isGroup}
                onChange={(e) => {
                  s.setAssignmentDetail({isGroup: e.target.checked});
                }}
                className={styles.checkboxInput}
              />
              {t("assignmentModal.groupAssignment")}
            </label>
          </div>
        </div>
        
        <div className={styles.modalFooter}>
          <button className={styles.cancelButton} onClick={s.closeAssignmentEditModal}>
            {t("assignmentModal.cancelButton")}
          </button>
          <button className={styles.saveButton} onClick={s.saveAssignmentDetails}>
            {t("assignmentModal.saveButton")}
          </button>
        </div>
      </div>
    </div>
  );
});

export default AssignmentEditModal;
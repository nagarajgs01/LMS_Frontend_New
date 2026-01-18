import React, {useState} from "react";
import {useTranslation} from "react-i18next";
import styles from "./AssignmentEdit.module.scss";
import RichTextEditor from "@/components/RichTextEditor";
import FileSection from "./components/FileSection";
import {useCoursePageMode} from "../../contexts/CoursePageModeContext";
import {useAssignmentEdit} from "@/pages/CourseDetailPage/components/SingleEditPanel/hooks/useAssignmentEdit";
import {AssignmentThumbnail} from "@/pages/CourseDetailPage/types";

const DOCUMENT_CATEGORIES = ["Homework", "Lab", "Project", "Others"];

interface AssignmentEditProps {
  assignment: AssignmentThumbnail;
}

export const AssignmentEdit: React.FC<AssignmentEditProps> = ({assignment}) => {
  const {t} = useTranslation("course");
  
  const {mode, setMode} = useCoursePageMode();
  const {currentAssignment, updateAssignment, saveAssignment} = useAssignmentEdit(assignment);
  
  const [isGroup, setIsGroup] = useState(false);
  
  if (mode !== "singleEdit") return null;
  
  return (
    <div className={styles.container}>
      <div className={styles.bodyContainer}>
        <div className={styles.titleContainer}>
          <input
            type="text"
            value={currentAssignment.title}
            onChange={(e) => {
              updateAssignment({title: e.target.value});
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
                value={currentAssignment.dueTime || new Date().toISOString().slice(0, 10) + "T23:59"}
                onChange={(e) => {
                  updateAssignment({dueTime: e.target.value});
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
              value={currentAssignment.type}
              onChange={(e) => {
                updateAssignment({type: e.target.value});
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
              checked={isGroup}
              onChange={(e) => {
                setIsGroup(e.target.checked);
              }}
              className={styles.checkboxInput}
            />
            {t("assignmentModal.groupAssignment")}
          </label>
        </div>
      </div>
      
      <div className={styles.footerContainer}>
        <button className={styles.cancelButton} onClick={() => setMode("edit")}>
          {t("assignmentModal.cancelButton")}
        </button>
        <button className={styles.saveButton} onClick={() => {
          saveAssignment();
        }}>
          {t("assignmentModal.saveButton")}
        </button>
      </div>
    </div>
  )
}
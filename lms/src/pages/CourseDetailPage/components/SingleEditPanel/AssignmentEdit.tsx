import React, {useEffect, useState} from "react";
import {useTranslation} from "react-i18next";
import styles from "./AssignmentEdit.module.scss";
import RichTextEditor from "@/components/RichTextEditor";
import FileSection from "./components/FileSection";
import {useCourseDetail} from "../../contexts/useCourseDetail";
import {useAssignmentEditStore} from "@/pages/CourseDetailPage/store/useAssignmentEditStore";

const DOCUMENT_CATEGORIES = ["Homework", "Lab", "Project", "Others"];

export const AssignmentEdit: React.FC = () => {
  const {t} = useTranslation("course");
  
  const {mode, setMode} = useCourseDetail();
  
  const {assignment} = useAssignmentEditStore();
  
  const [title, setTitle] = useState("");
  const [dueTime, setDueTime] = useState("");
  const [assignmentType, setAssignmentType] = useState("Homework");
  const [description, setDescription] = useState("");
  const [isGroup, setIsGroup] = useState(false);
  
  useEffect(() => {
    setTitle(assignment.title);
    setDueTime(assignment.dueTime);
    setAssignmentType(assignment.type);
    setDescription(assignment.description);
  }, [assignment]);
  
  if (mode !== "singleEdit") return null;
  
  return (
    <div className={styles.container}>
      <div className={styles.bodyContainer}>
        <div className={styles.titleContainer}>
          <input
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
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
                value={dueTime}
                onChange={(e) => {
                  setDueTime(e.target.value);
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
              value={assignmentType}
              onChange={(e) => {
                setAssignmentType(e.target.value);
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
                content={description}
                placeholder={t("blockEditor.placeholder")}
                onChange={(content: string) => {
                  // setDescription(content)
                }}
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
        <button className={styles.saveButton}>
          {t("assignmentModal.saveButton")}
        </button>
      </div>
    </div>
  )
}
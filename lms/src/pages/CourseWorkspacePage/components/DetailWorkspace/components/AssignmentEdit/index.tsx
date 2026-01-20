import React, {useState, useEffect} from "react";
import {useTranslation} from "react-i18next";
import RichTextEditor from "@/components/RichTextEditor";
import FileSection from "../../components/FileSection";
import styles from "./index.module.scss";
import {FileInfo} from "@/types";
import {AssignmentBase} from "../../../../types";
import {AssignmentEditStore, useAssignmentEditStore} from "../../stores/useAssignmentEditStore";
import {v4} from "uuid";
import {DetailWorkspaceConfig} from "../../../../config";
import {DEFAULT_ASSIGNMENT_BASE, DEFAULT_ASSIGNMENT_PREVIEW} from "../../../../constants";


const DOCUMENT_CATEGORIES = ["Homework", "Lab", "Project", "Others"];

export const AssignmentEdit: React.FC = () => {
  const {t} = useTranslation("course");
  
  const {assignment} = useAssignmentEditStore();
  
  const [title, setTitle] = useState("");
  const [dueTime, setDueTime] = useState("");
  const [assignmentType, setAssignmentType] = useState("Homework");
  const [description, setDescription] = useState("");
  const [, setAttachments] = useState<FileInfo[]>([]);
  
  const [allowLateSubmission, setAllowLateSubmission] = useState(false);
  const [allowedResubmissionCount, setAllowedResubmissionCount] = useState(0);
  
  useEffect(() => {
    if (assignment) {
      setTitle(assignment.title);
      setDueTime(assignment.dueTime);
      setAssignmentType(assignment.type);
      setDescription(assignment.description);
      setAttachments(assignment.attachments || []);
      
      if (assignment.settings) {
        setAllowLateSubmission(assignment.settings.allowLateSubmission);
        setAllowedResubmissionCount(assignment.settings.allowedResubmissionCount);
      }
    }
  }, [assignment]);
  
  return (
    <div className={styles.container}>
      <div className={styles.bodyContainer}>
        <div className={styles.titleContainer}>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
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
                onChange={(e) => setDueTime(e.target.value)}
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
              onChange={(e) => setAssignmentType(e.target.value)}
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
        
        <div className={styles.settingsSection}>
          <h3 className={styles.settingsTitle}>{t("assignmentModal.settings")}</h3>
          
          <div className={styles.settingRow}>
            <label className={styles.settingLabel}>
              <input
                type="checkbox"
                checked={allowLateSubmission}
                onChange={(e) => setAllowLateSubmission(e.target.checked)}
                className={styles.settingCheckbox}
              />
              <span>{t("assignmentModal.allowLateSubmission")}</span>
            </label>
            
            <div className={styles.settingInputGroup}>
              <span className={styles.settingText}>
                {t("assignmentModal.allowedResubmissionCount")}
              </span>
              <input
                type="number"
                min="0"
                max="10"
                value={allowedResubmissionCount}
                onChange={(e) => setAllowedResubmissionCount(parseInt(e.target.value) || 0)}
                className={styles.resubmissionInput}
              />
            </div>
          </div>
        </div>
        
        <div className={styles.editorContainer}>
          <div className={styles.editorWrapper}>
            <RichTextEditor
              content={description}
              placeholder={t("blockEditor.placeholder")}
              onChange={setDescription}
            />
            
            <FileSection/>
          </div>
        </div>
      </div>
      
      <div className={styles.footerContainer}>
        <button className={styles.cancelButton} onClick={() => {
        }}>
          {t("assignmentModal.cancelButton")}
        </button>
        <button className={styles.saveButton} onClick={() => {
        }}>
          {t("assignmentModal.saveButton")}
        </button>
      </div>
    </div>
  );
};

export interface AssignmentEditQuery {
  assignmentId: string;
  isNew: boolean;
}

export const AssignmentEditConfig: DetailWorkspaceConfig<AssignmentBase, AssignmentEditQuery, AssignmentEditStore> = {
  type: "teacher-assignment-edit",
  component: AssignmentEdit,
  store: useAssignmentEditStore,
  
  queryFn: (query) => async (context, store) => {
    const {courseInfo, activeUnitIndex} = store;
    if (query.isNew) {
      const newId = v4();
      await context.serviceFactory.getAssignmentService().createAssignment({
        courseCode: courseInfo.courseCode,
        courseUnitId: courseInfo[activeUnitIndex].id,
      }, {
        ...DEFAULT_ASSIGNMENT_PREVIEW,
        id: newId,
        index: courseInfo.courseUnits[activeUnitIndex].assignments.length
      });
      const newAssignment: AssignmentBase = {
        ...DEFAULT_ASSIGNMENT_BASE,
        id: newId,
        updatedAt: new Date().toISOString(),
      }
      return newAssignment;
    }
    return await context.serviceFactory.getAssignmentService().getAssignmentForEdit({
      courseCode: courseInfo.courseCode,
      courseUnitId: courseInfo.courseUnits[activeUnitIndex].id,
      assignmentId: query.assignmentId,
    });
  },
  
  queryKey: (query) => (_context, store) => {
    const {courseInfo, activeUnitIndex} = store;
    return ['assignment-edit', query.assignmentId, courseInfo.courseCode, courseInfo.courseUnits[activeUnitIndex].id];
  }
}
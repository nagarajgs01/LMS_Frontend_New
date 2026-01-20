import React from "react";
import {useTranslation} from "react-i18next";
import FileSection from "../../components/FileSection";
import styles from "./index.module.scss";
import {AssignmentBase} from "../../../../types";
import {AssignmentEditStore, useAssignmentEditStore} from "../../stores/useAssignmentEditStore";
import {v4} from "uuid";
import {DetailWorkspaceConfig} from "../../../../config";
import {DEFAULT_ASSIGNMENT_BASE, DEFAULT_ASSIGNMENT_PREVIEW} from "../../../../constants";
import {ActionButtons} from "./ActionButtons";
import {AssignmentEditor} from "./AssignmentEditor";
import {AssignmentHeader} from "./AssignmentHeader";
import {AssignmentInfoRow} from "./AssignmentInfoRow";
import {AssignmentSettingsSection} from "./AssignmentSettingsSection";

const DOCUMENT_CATEGORIES = ["Homework", "Lab", "Project", "Others"];

export const AssignmentEdit: React.FC = () => {
  const {t} = useTranslation("course");
  
  const {
    assignment,
    isDirty,
    isSaving,
    error,
    updateField,
    updateSettings,
    saveAssignment,
  } = useAssignmentEditStore();
  
  return (
    <form
      className={styles.container}
      onSubmit={(e) => {
        e.preventDefault();
        saveAssignment();
      }}
    >
      <div className={styles.bodyContainer}>
        {error && (
          <div className={styles.errorAlert} role="alert">
            <span className={styles.errorIcon}>!</span>
            <span>{error}</span>
          </div>
        )}
        
        <AssignmentHeader
          title={assignment.title}
          onTitleChange={(value) => updateField('title', value)}
          placeholder={t("assignmentModal.titlePlaceholder")}
        />
        
        <div className={styles.formSection}>
          <AssignmentInfoRow
            icon="/icons/assignments/clock.png"
            label={t("assignmentModal.dueTimeLabel")}
            alt="clock"
          >
            <input
              type="datetime-local"
              value={assignment.dueTime}
              onChange={(e) => updateField('dueTime', e.target.value)}
              className={styles.datetimeInput}
              min={new Date().toISOString().slice(0, 16)}
              required
            />
          </AssignmentInfoRow>
          
          <AssignmentInfoRow
            icon="/icons/assignments/document-text.png"
            label={t("assignmentModal.typeLabel")}
            alt="document"
          >
            <select
              value={assignment.type}
              onChange={(e) => updateField('type', e.target.value)}
              className={styles.typeSelect}
            >
              {DOCUMENT_CATEGORIES.map((type) => (
                <option key={type} value={type}>
                  {t(`assignmentModal.categories.${type.toLowerCase()}`)}
                </option>
              ))}
            </select>
          </AssignmentInfoRow>
        </div>
        
        <AssignmentSettingsSection
          settings={assignment.settings}
          onSettingsChange={updateSettings}
        />
        
        <AssignmentEditor
          description={assignment.description}
          onDescriptionChange={(value) => updateField('description', value)}
          placeholder={t("blockEditor.placeholder")}
        />
        
        <div className={styles.attachmentsSection}>
          <div className={styles.attachmentsHeader}>
            <span className={styles.attachmentsLabel}>附件</span>
            <span className={styles.attachmentsHint}>支持图片、文档、压缩包等文件</span>
          </div>
          <FileSection/>
        </div>
      </div>
      
      <ActionButtons
        onCancel={() => {
        }}
        onSave={saveAssignment}
        isSaving={isSaving}
        isDirty={isDirty}
        cancelText={t("assignmentModal.cancelButton")}
        saveText={t("assignmentModal.saveButton")}
      />
    </form>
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
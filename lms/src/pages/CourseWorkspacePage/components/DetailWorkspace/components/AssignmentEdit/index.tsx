import React from "react";
import {useTranslation} from "react-i18next";
import RichTextEditor from "@/components/RichTextEditor";
import FileSection from "../../components/FileSection";
import styles from "./index.module.scss";
import {AssignmentBase, AssignmentSettings} from "../../../../types";
import {AssignmentEditStore, useAssignmentEditStore} from "../../stores/useAssignmentEditStore";
import {v4} from "uuid";
import {DetailWorkspaceConfig} from "../../../../config";
import {DEFAULT_ASSIGNMENT_BASE, DEFAULT_ASSIGNMENT_PREVIEW} from "../../../../constants";


const DOCUMENT_CATEGORIES = ["Homework", "Lab", "Project", "Others"];

interface AssignmentHeaderProps {
  title: string;
  onTitleChange: (title: string) => void;
  placeholder: string;
}

const AssignmentHeader: React.FC<AssignmentHeaderProps> = ({
                                                             title,
                                                             onTitleChange,
                                                             placeholder,
                                                           }) => (
  <div className={styles.titleContainer}>
    <input
      type="text"
      value={title}
      onChange={(e) => onTitleChange(e.target.value)}
      placeholder={placeholder}
      className={styles.titleInput}
      maxLength={200}
    />
    {title.length > 180 && (
      <div className={styles.charCount}>
        {title.length}/200
      </div>
    )}
  </div>
);

interface AssignmentInfoRowProps {
  icon: string;
  label: string;
  alt: string;
  children: React.ReactNode;
}

const AssignmentInfoRow: React.FC<AssignmentInfoRowProps> = ({
                                                               icon,
                                                               label,
                                                               alt,
                                                               children,
                                                             }) => (
  <div className={styles.formRow}>
    <div className={styles.formLabel}>
      <img src={icon} className={styles.labelIcon} alt={alt}/>
      <span>{label}</span>
    </div>
    <div className={styles.formControl}>
      {children}
    </div>
  </div>
);

interface AssignmentSettingsSectionProps {
  settings: AssignmentSettings;
  onSettingsChange: <K extends keyof AssignmentSettings>(field: K, value: AssignmentSettings[K]) => void;
}

const AssignmentSettingsSection: React.FC<AssignmentSettingsSectionProps> = ({
                                                                               settings,
                                                                               onSettingsChange,
                                                                             }) => (
  <div className={styles.settingsSection}>
    <h3 className={styles.settingsTitle}>作业设置</h3>
    
    <div className={styles.settingsGrid}>
      <label className={styles.settingItem}>
        <input
          type="checkbox"
          checked={settings.allowLateSubmission}
          onChange={(e) => onSettingsChange('allowLateSubmission', e.target.checked)}
          className={styles.settingCheckbox}
        />
        <div className={styles.settingContent}>
          <span className={styles.settingText}>允许迟交</span>
          <span className={styles.settingHint}>学生可以在截止时间后提交作业</span>
        </div>
      </label>
      
      <div className={styles.settingItem}>
        <div className={styles.settingContent}>
          <span className={styles.settingText}>允许重新提交次数</span>
          <span className={styles.settingHint}>学生可以重新提交作业的最大次数</span>
        </div>
        <div className={styles.resubmissionControl}>
          <button
            type="button"
            onClick={() => onSettingsChange('allowedResubmissionCount', Math.max(0, settings.allowedResubmissionCount - 1))}
            className={styles.resubmissionButton}
            disabled={settings.allowedResubmissionCount === 0}
          >
            -
          </button>
          <input
            type="number"
            min="0"
            max="10"
            value={settings.allowedResubmissionCount}
            onChange={(e) => onSettingsChange('allowedResubmissionCount', parseInt(e.target.value) || 0)}
            className={styles.resubmissionInput}
          />
          <button
            type="button"
            onClick={() => onSettingsChange('allowedResubmissionCount', Math.min(10, settings.allowedResubmissionCount + 1))}
            className={styles.resubmissionButton}
            disabled={settings.allowedResubmissionCount === 10}
          >
            +
          </button>
        </div>
      </div>
    </div>
  </div>
);

interface AssignmentEditorProps {
  description: string;
  onDescriptionChange: (description: string) => void;
  placeholder: string;
}

const AssignmentEditor: React.FC<AssignmentEditorProps> = ({
                                                             description,
                                                             onDescriptionChange,
                                                             placeholder,
                                                           }) => (
  <div className={styles.editorContainer}>
    <div className={styles.editorHeader}>
      <span className={styles.editorLabel}>作业描述</span>
      <span className={styles.editorHint}>详细描述作业要求和提交规范</span>
    </div>
    <div className={styles.editorWrapper}>
      <RichTextEditor
        content={description}
        placeholder={placeholder}
        onChange={onDescriptionChange}
      />
    </div>
  </div>
);

interface ActionButtonsProps {
  onCancel: () => void;
  onSave: () => void;
  isSaving: boolean;
  isDirty: boolean;
  disabled?: boolean;
  cancelText: string;
  saveText: string;
}

const ActionButtons: React.FC<ActionButtonsProps> = ({
                                                       onCancel,
                                                       onSave,
                                                       isSaving,
                                                       isDirty,
                                                       disabled = false,
                                                       cancelText,
                                                       saveText,
                                                     }) => (
  <div className={styles.footerContainer}>
    <div className={styles.errorMessage} id="assignment-error"></div>
    <div className={styles.buttonGroup}>
      <button
        type="button"
        className={styles.cancelButton}
        onClick={onCancel}
        disabled={isSaving}
      >
        {cancelText}
      </button>
      <button
        type="button"
        className={styles.saveButton}
        onClick={onSave}
        disabled={disabled || isSaving || !isDirty}
      >
        {isSaving ? (
          <>
            <span className={styles.spinner}></span>
            保存中...
          </>
        ) : (
          saveText
        )}
      </button>
    </div>
  </div>
);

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
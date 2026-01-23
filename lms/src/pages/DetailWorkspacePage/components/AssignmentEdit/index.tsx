import React from "react";
import {useTranslation} from "react-i18next";
import {FileSection} from "@/components/FileSection";
import styles from "./index.module.scss";
import {useAssignmentEditStore} from "../../stores/useAssignmentEditStore";
import {ActionButtons} from "./ActionButtons";
import {Editor} from "./Editor";
import {Header} from "./Header";
import {SettingsSection} from "./SettingsSection";
import {DetailWorkspaceConfig} from "../../types";
import {MockServiceFactory} from "../../api";
import {PropertyRow} from "@/components/PropertyRow";
import {PropertyForm} from "@/components/PropertyForm";

const DOCUMENT_CATEGORIES = ["Homework", "Lab", "Project", "Others"];

export const AssignmentEdit: React.FC = () => {
  const {t} = useTranslation("detailWorkspace");
  
  const {__meta, update, assignment} = useAssignmentEditStore();
  
  const error = React.useMemo(() => {
    const key = Object.keys(__meta.errors)[0];
    if (!key) return null;
    return __meta.errors[key];
  }, [__meta.errors]);
  
  return (
    <form
      className={styles.container}
      onSubmit={(e) => {
        e.preventDefault();
      }}
    >
      <div className={styles.bodyContainer}>
        {error !== null && (
          <div className={styles.errorAlert} role="alert">
            <span className={styles.errorIcon}>!</span>
            <span>{error}</span>
          </div>
        )}
        
        <Header/>
        
        <PropertyForm title={t("assignment.basics")}>
          <PropertyRow title={t("assignmentModal.dueTimeLabel")}>
            <input
              type="datetime-local"
              value={assignment.dueTime.toISOString().slice(0, 16)}
              onChange={(e) => {
                update("assignments", assignment.id, {dueTime: new Date(e.target.value)});
              }}
              className={styles.datetimeInput}
              min={new Date().toISOString().slice(0, 16)}
              required
            />
          </PropertyRow>
          
          <PropertyRow title={t("assignmentModal.typeLabel")}>
            <select
              value={assignment.type}
              onChange={(e) => {
                update("assignments", assignment.id, {type: e.target.value});
              }}
              className={styles.typeSelect}
            >
              {DOCUMENT_CATEGORIES.map((type) => (
                <option key={type} value={type}>
                  {t(`assignmentModal.categories.${type.toLowerCase()}`)}
                </option>
              ))}
            </select>
          </PropertyRow>
        </PropertyForm>
        
        <SettingsSection/>
        
        <Editor/>
        
        <div className={styles.attachmentsSection}>
          <div className={styles.attachmentsHeader}>
            <span className={styles.attachmentsLabel}>{t('assignmentEdit.attachments')}</span>
            <span className={styles.attachmentsHint}>{t('assignmentEdit.attachmentsHint')}</span>
          </div>
          <FileSection
            files={[]}
            uploadFunction={async () => ""}
            onUploaded={() => {
            }}
          />
        </div>
      </div>
      
      <ActionButtons/>
    </form>
  );
};

export interface AssignmentEditQuery {
  assignmentId: string;
  courseCode: string;
  courseUnitId: string;
}

const serviceFactory = new MockServiceFactory();

export const AssignmentEditConfig: DetailWorkspaceConfig<"teacher-assignment-edit"> = {
  type: "teacher-assignment-edit",
  component: AssignmentEdit,
  store: useAssignmentEditStore,
  
  queryFn: (query) => async () => {
    return await serviceFactory.getAssignmentService().getAssignmentForEdit({
      courseCode: query.courseCode,
      courseUnitId: query.courseUnitId,
      assignmentId: query.assignmentId,
    });
  },
  
  queryKey: (query) => {
    return ['assignment-edit', query.assignmentId, query.courseCode, query.courseUnitId];
  }
}
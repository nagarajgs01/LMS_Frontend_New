import React from "react";
import {useTranslation} from "react-i18next";
import {FileSection} from "@/components/FileSection";
import styles from "./index.module.scss";
import {useAssignmentEditStore} from "../../stores/useAssignmentEditStore";
import {ActionButtons} from "./ActionButtons";
import {SettingsSection} from "./SettingsSection";
import {DetailWorkspaceConfig} from "../../types";
import {MockServiceFactory} from "../../api";
import {PropertyRow} from "@/components/PropertyRow";
import {PropertyForm} from "@/components/PropertyForm";
import {RichTextEditor} from "@/components/RichTextEditor";

const DOCUMENT_CATEGORIES = ["Homework", "Lab", "Project", "Others"];

export const AssignmentEdit: React.FC = () => {
  const {t} = useTranslation("detailWorkspace");
  
  const {update, assignment} = useAssignmentEditStore();
  
  return (
    <form
      className={styles.container}
      onSubmit={(e) => {
        e.preventDefault();
      }}
    >
      <div className={styles.titleContainer}>
        <input
          type="text"
          value={assignment.title}
          onChange={(e) => {
            update("assignments", assignment.id, {
              title: e.target.value,
            })
          }}
          placeholder={t("assignmentModal.titlePlaceholder")}
          className={styles.titleInput}
          maxLength={50}
        />
      </div>
      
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
      
      <PropertyForm title={t('assignmentEdit.description')} transparent={true}>
        <RichTextEditor
          content={assignment.description}
          placeholder={t("blockEditor.placeholder")}
          onChange={(value) => {
            update("assignments", assignment.id, {
              description: value,
            })
          }}
        />
      </PropertyForm>
      
      <PropertyForm title={t('assignmentEdit.attachments')} transparent={true}>
        <FileSection
          files={[]}
          uploadFunction={async () => ""}
          onUploaded={() => {
          }}
        />
      </PropertyForm>
      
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
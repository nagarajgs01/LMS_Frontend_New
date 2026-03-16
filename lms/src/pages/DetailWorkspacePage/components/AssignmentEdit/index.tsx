import React from "react";
import { useTranslation } from "react-i18next";
import { FileSection } from "@/components/FileSection";
import styles from "./index.module.scss";
import { useAssignmentEditStore } from "../../stores/useAssignmentEditStore";
import { ActionButtons } from "./ActionButtons";
import { PropertyRow } from "@/components/PropertyRow";
import { PropertyForm } from "@/components/PropertyForm";
import { RichTextEditor } from "@/components/RichTextEditor";
import { IntegerInput } from "@/components/IntegerInput";
import { FileView } from "@/types/file";

const DOCUMENT_CATEGORIES = ["Homework", "Lab", "Project", "Others"];

export const AssignmentEdit: React.FC = () => {
  const { t } = useTranslation("detailWorkspace");

  const {
    update,
    assignment,
    updateRoot,
    relations,
    entities,
    newFiles,
    deletedExistingFileIds,
    addNewFile,
    removeNewFile,
    markExistingFileDeleted,
  } = useAssignmentEditStore();

  const relatedFiles = useAssignmentEditStore.getState().getRelated(
    "assignments",
    assignment.id,
    "assignmentFiles"
  ) as any[];

  const existingFiles: FileView[] = relatedFiles
    .filter((f) => !deletedExistingFileIds.includes(f.id))
    .map((f) => ({
      id: f.id,
      filename: f.fileName ?? f.filename,
      mimeType: f.mimeType,
      fileSize: f.fileSize ?? 0,
      updatedAt: f.updatedAt ? new Date(f.updatedAt) : new Date(),
      uploadStatus: undefined,
    }));

  const newFileViews: FileView[] = newFiles.map((file, index) => ({
    id: -1000 - index,
    filename: file.name,
    fileSize: file.size,
    
    mimeType: file.type,
    updatedAt: new Date(),
    uploadStatus: "idle",
  }));

  const allFiles: FileView[] = [...existingFiles, ...newFileViews];

  const toDateTimeLocalValue = (value: Date | string | null | undefined) => {
    if (!value) return "";

    const date = value instanceof Date ? value : new Date(value);
    if (isNaN(date.getTime())) return "";

    const pad = (n: number) => n.toString().padStart(2, "0");

    return (
      `${date.getFullYear()}-` +
      `${pad(date.getMonth() + 1)}-` +
      `${pad(date.getDate())}T` +
      `${pad(date.getHours())}:` +
      `${pad(date.getMinutes())}`
    );
  };

  const fromDateTimeLocalValue = (value: string) => {
    const [datePart, timePart] = value.split("T");
    const [year, month, day] = datePart.split("-").map(Number);
    const [hour, minute] = timePart.split(":").map(Number);

    return new Date(year, month - 1, day, hour, minute);
  };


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
            updateRoot({
              title: e.target.value,
            });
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
            value={toDateTimeLocalValue(assignment.dueTime)}
            onChange={(e) => {
              updateRoot({
                dueTime: fromDateTimeLocalValue(e.target.value),
              });
            }}
            className={styles.datetimeInput}
            min={toDateTimeLocalValue(new Date())}
            required
          />
        </PropertyRow>

        <PropertyRow title={t("assignmentModal.typeLabel")}>
          <select
            value={assignment.type}
            onChange={(e) => {
              updateRoot({ type: e.target.value });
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

      <PropertyForm title={t('assignmentEdit.settings')}>
        <PropertyRow title={t('assignmentEdit.allowLateSubmission')}
          description={t('assignmentEdit.allowLateSubmissionHint')}
        >
          <input
            type="checkbox"
            checked={assignment.settings.allowLateSubmission}
            onChange={(e) => {
              updateRoot({
                settings: {
                  ...assignment.settings,
                  allowLateSubmission: e.target.checked,
                },
              });
            }}
            className={styles.settingCheckbox}
          />
        </PropertyRow>
        <PropertyRow title={t('assignmentEdit.allowedResubmissionCount')}
          description={t('assignmentEdit.allowedResubmissionCountHint')}
        >
          <IntegerInput value={assignment.settings.allowedResubmissionCount}
            onUpdate={(value) => {
              updateRoot({
                settings: {
                  ...assignment.settings,
                  allowedResubmissionCount: value,
                },
              });
            }}
          />
        </PropertyRow>
        <PropertyRow title={t('assignmentEdit.groupAssignment')}
          description={t('assignmentEdit.groupAssignmentHint')}
        >
          <input
            type="checkbox"
            checked={assignment.isGroup === 1}
            onChange={(e) => {
              updateRoot({
                isGroup: e.target.checked ? 1 : 0,
              });
            }}
            className={styles.settingCheckbox}
          />
        </PropertyRow>
        <PropertyRow title={t('assignmentEdit.submissionRequired')}
          description={t('assignmentEdit.submissionRequiredHint')}
        >
          <input
            type="checkbox"
            checked={assignment.submissionRequired === 1}
            onChange={(e) => {
              updateRoot({
                submissionRequired: e.target.checked ? 1 : 0,
              });
            }}
            className={styles.settingCheckbox}
          />
        </PropertyRow>
      </PropertyForm>

      <PropertyForm title={t('assignmentEdit.description')} transparent={true}>
        <RichTextEditor
          content={assignment.description}
          placeholder={t("blockEditor.placeholder")}
          onChange={(value) => {
            updateRoot({ description: value });
          }}
        />
      </PropertyForm>

      <PropertyForm title={t('assignmentEdit.attachments')} transparent={true}>
        <FileSection
          files={allFiles}
          uploadFunction={async (file: File) => {
            addNewFile(file);
            return -1;
          }}
          onUploaded={() => { }}
          onDelete={(file) => {
            if (file.id > 0) {
              markExistingFileDeleted(file.id);
            } else {
              const index = Math.abs(file.id) - 1000;
              removeNewFile(index);
            }
          }}
        />
      </PropertyForm>

      <ActionButtons />
    </form>
  );
};

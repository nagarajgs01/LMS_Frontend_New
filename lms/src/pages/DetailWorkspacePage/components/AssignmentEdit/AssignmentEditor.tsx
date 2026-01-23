import React from "react";
import RichTextEditor from "@/components/RichTextEditor";
import styles from "./AssignmentEditor.module.scss";
import {useAssignmentEditStore} from "../../stores/useAssignmentEditStore";
import {useTranslation} from "react-i18next";

export const AssignmentEditor: React.FC = () => {
  const {t} = useTranslation("detailWorkspace");
  const {
    getAssignment,
    update,
  } = useAssignmentEditStore();
  const assignment = React.useMemo(() => getAssignment(), [getAssignment]);
  
  return (
    <div className={styles.editorContainer}>
      <div className={styles.editorHeader}>
        <span className={styles.editorLabel}>{t('assignmentEdit.description')}</span>
        <span className={styles.editorHint}>{t('assignmentEdit.descriptionHint')}</span>
      </div>
      <div className={styles.editorWrapper}>
        <RichTextEditor
          content={assignment.description}
          placeholder={t("blockEditor.placeholder")}
          onChange={(value) => {
            update("assignments", assignment.id, {
              description: value,
            })
          }}
        />
      </div>
    </div>
  );
};

import React from "react";
import RichTextEditor from "@/components/RichTextEditor";
import styles from "./AssignmentEditor.module.scss";
import {useAssignmentEditStore} from "../../stores/useAssignmentEditStore";
import {useTranslation} from "react-i18next";

export const AssignmentEditor: React.FC = () => {
  const {t} = useTranslation("course");
  const {
    assignment,
    updateField,
  } = useAssignmentEditStore();
  
  return (
    <div className={styles.editorContainer}>
      <div className={styles.editorHeader}>
        <span className={styles.editorLabel}>作业描述</span>
        <span className={styles.editorHint}>详细描述作业要求和提交规范</span>
      </div>
      <div className={styles.editorWrapper}>
        <RichTextEditor
          content={assignment.description}
          placeholder={t("blockEditor.placeholder")}
          onChange={(value) => updateField('description', value)}
        />
      </div>
    </div>
  );
};

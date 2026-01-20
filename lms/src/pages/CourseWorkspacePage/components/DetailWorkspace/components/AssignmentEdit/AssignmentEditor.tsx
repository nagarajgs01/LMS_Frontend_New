import React from "react";
import RichTextEditor from "@/components/RichTextEditor";
import styles from "./AssignmentEditor.module.scss";

interface AssignmentEditorProps {
  description: string;
  onDescriptionChange: (description: string) => void;
  placeholder: string;
}

export const AssignmentEditor: React.FC<AssignmentEditorProps> = ({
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

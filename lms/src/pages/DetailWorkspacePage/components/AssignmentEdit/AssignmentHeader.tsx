import React from "react";
import styles from "./AssignmentHeader.module.scss";
import {useAssignmentEditStore} from "../../stores/useAssignmentEditStore";
import {useTranslation} from "react-i18next";

export const AssignmentHeader: React.FC = () => {
  const {t} = useTranslation("course");
  const {
    getAssignment,
    update,
  } = useAssignmentEditStore();
  const assignment = React.useMemo(() => getAssignment(), [getAssignment]);
  
  return (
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
        maxLength={200}
      />
      {assignment.title.length > 180 && (
        <div className={styles.charCount}>
          {assignment.title.length}/200
        </div>
      )}
    </div>
  );
};
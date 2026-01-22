import React from "react";
import styles from "./AssignmentDescription.module.scss";
import {useStudentAssignmentStore} from "../../stores/useStudentAssignmentStore";
import {useTranslation} from "react-i18next";

export const AssignmentDescription: React.FC = () => {
  const {t} = useTranslation("detailWorkspace");
  const {assignment} = useStudentAssignmentStore();
  
  return (
    <div className={styles.descriptionSection}>
      <h3 className={styles.sectionTitle}>{t("assignment.description")}</h3>
      <div
        className={styles.descriptionContent}
        dangerouslySetInnerHTML={{__html: assignment.description}}
      />
    </div>
  );
};
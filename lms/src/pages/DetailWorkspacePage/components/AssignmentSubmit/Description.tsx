import React from "react";
import styles from "./Description.module.scss";
import {useAssignmentSubmitStore} from "../../stores/useAssignmentSubmitStore";
import {useTranslation} from "react-i18next";

export const Description: React.FC = () => {
  const {t} = useTranslation("detailWorkspace");
  const {assignment} = useAssignmentSubmitStore();
  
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
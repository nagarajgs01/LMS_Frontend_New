import React from "react";
import styles from "./AssignmentDescription.module.scss";

export const AssignmentDescription: React.FC<{
  description: string;
  t: (key: string) => string;
}> = ({description, t}) => (
  <div className={styles.descriptionSection}>
    <h3 className={styles.sectionTitle}>{t("assignment.description")}</h3>
    <div
      className={styles.descriptionContent}
      dangerouslySetInnerHTML={{__html: description}}
    />
  </div>
);
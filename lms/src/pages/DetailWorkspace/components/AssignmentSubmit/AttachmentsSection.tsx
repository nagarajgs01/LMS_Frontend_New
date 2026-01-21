import React from "react";
import styles from "./AttachmentsSection.module.scss";
import {formatFileSize} from "@/utils/formats/fileSize";
import {useStudentAssignmentStore} from "../../stores/useStudentAssignmentStore";
import {useTranslation} from "react-i18next";

export const AttachmentsSection: React.FC = () => {
  const {t} = useTranslation("detailWorkspace");
  const {assignment} = useStudentAssignmentStore();
  
  return (
    <div className={styles.attachmentsSection}>
      <h3 className={styles.sectionTitle}>{t("assignment.attachments")}</h3>
      <div className={styles.attachmentList}>
        {assignment.attachments.map(file => (
          <a
            key={file.id}
            href={"#"}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.attachmentItem}
          >
            <span className={styles.fileName}>{file.name}</span>
            <span className={styles.fileSize}>{formatFileSize(file.size)}</span>
          </a>
        ))}
      </div>
    </div>
  );
};
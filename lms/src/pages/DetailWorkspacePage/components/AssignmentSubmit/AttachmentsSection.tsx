import React from "react";
import styles from "./AttachmentsSection.module.scss";
import {formatFileSize} from "@/utils/file-utils";
import {useAssignmentSubmitStore} from "../../stores/useAssignmentSubmitStore";
import {useTranslation} from "react-i18next";
import {FileEntity} from "@/pages/DetailWorkspacePage/config";

export const AttachmentsSection: React.FC = () => {
  const {t} = useTranslation("detailWorkspace");
  const {assignment, getRelated} = useAssignmentSubmitStore();
  
  const attachments = React.useMemo(() => {
    const a: FileEntity[] = getRelated("assignments", assignment.id, "assignmentFiles");
    return a;
  }, [assignment.id, getRelated]);
  
  return (
    <div className={styles.attachmentsSection}>
      <h3 className={styles.sectionTitle}>{t("assignment.attachments")}</h3>
      <div className={styles.attachmentList}>
        {attachments.map(file => (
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
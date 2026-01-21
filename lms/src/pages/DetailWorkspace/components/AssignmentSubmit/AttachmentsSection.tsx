import React from "react";
import styles from "./AttachmentsSection.module.scss";
import {FileInfo} from "@/types";
import {formatFileSize} from "@/utils/formats/fileSize";

export const AttachmentsSection: React.FC<{
  attachments: FileInfo[];
  t: (key: string) => string;
}> = ({attachments, t}) => (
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
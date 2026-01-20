import React from "react";
import {useTranslation} from "react-i18next";
import styles from "./SubmissionSection.module.scss";
import {StudentState} from "../../../../types/assignment";
import {formatFileSize} from "@/utils/formats/fileSize";

interface SubmissionSectionProps {
  student: StudentState | null;
}

export const SubmissionSection: React.FC<SubmissionSectionProps> = ({student}) => {
  const {t} = useTranslation('course');
  
  return (
    <React.Fragment>
      {student?.submission ? (
        <>
          <div className={styles.submissionContent}>
            <div
              className={styles.contentPreview}
              dangerouslySetInnerHTML={{__html: student.submission.submissionContent}}
            />
          </div>
          
          {student.submission.submissionFiles.length > 0 && (
            <div className={styles.submissionFiles}>
              <h4 className={styles.filesTitle}>{t('assignment.submissionFiles')}</h4>
              <div className={styles.fileList}>
                {student.submission.submissionFiles.map((file) => (
                  <a
                    key={file.id}
                    href={''}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.fileItem}
                  >
                    <span className={styles.fileName}>{file.name}</span>
                    <span className={styles.fileSize}>{formatFileSize(file.size)}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <div className={styles.noSubmission}>
          {t('assignment.noSubmission')}
        </div>
      )}
    </React.Fragment>
  );
};
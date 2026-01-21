import React from "react";
import {useTranslation} from "react-i18next";
import styles from "./SubmissionSection.module.scss";
import {useAssignmentReviewStore} from "../../stores/useAssignmentReviewStore";
import {formatFileSize} from "@/utils/formats/fileSize";

export const SubmissionSection: React.FC = () => {
  const {t} = useTranslation('course');
  
  const {
    selectedStudent
  } = useAssignmentReviewStore();
  
  return (
    <React.Fragment>
      {selectedStudent?.submission ? (
        <>
          <div className={styles.submissionContent}>
            <div
              className={styles.contentPreview}
              dangerouslySetInnerHTML={{__html: selectedStudent.submission.submissionContent}}
            />
          </div>
          
          {selectedStudent.submission.submissionFiles.length > 0 && (
            <div className={styles.submissionFiles}>
              <h4 className={styles.filesTitle}>{t('assignment.submissionFiles')}</h4>
              <div className={styles.fileList}>
                {selectedStudent.submission.submissionFiles.map((file) => (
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
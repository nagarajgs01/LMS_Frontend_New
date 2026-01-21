import React from "react";
import {useTranslation} from "react-i18next";
import styles from "./SubmissionSection.module.scss";
import {useAssignmentReviewStore} from "../../stores/useAssignmentReviewStore";
import {formatFileSize} from "@/utils/formats/fileSize";
import ReactMarkdown from "react-markdown";

export const SubmissionSection: React.FC = () => {
  const {t} = useTranslation('detailWorkspace');
  
  const {
    selectedStudent
  } = useAssignmentReviewStore();
  
  return (
    <React.Fragment>
      {selectedStudent !== null && selectedStudent.submission !== null ? (
        <>
          <div className={styles.submissionContent}>
            <ReactMarkdown>{selectedStudent.submission.submissionContent}</ReactMarkdown>
          </div>
          
          {selectedStudent.submission.submissionFiles.length > 0 && (
            <div className={styles.submissionFiles}>
              <h4 className={styles.filesTitle}>{t('assignmentReview.submissionFiles')}</h4>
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
          {t('assignmentReview.noSubmission')}
        </div>
      )}
    </React.Fragment>
  );
};
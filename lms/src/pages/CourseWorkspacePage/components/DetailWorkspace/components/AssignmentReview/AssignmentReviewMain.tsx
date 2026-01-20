import React from "react";
import {useTranslation} from "react-i18next";
import styles from "./AssignmentReviewMain.module.scss";
import {useAssignmentReviewStore} from "../../stores/useAssignmentReviewStore";
import {SubmissionSection} from "./SubmissionSection";
import {ReviewSection} from "./ReviewSection";

export const AssignmentReviewMain: React.FC = () => {
  const {t} = useTranslation('course');
  
  const assignment = useAssignmentReviewStore((state) => state.assignment);
  const selectedStudent = useAssignmentReviewStore((state) => state.selectedStudent);
  const [headerCollapsed, setHeaderCollapsed] = React.useState(false);
  
  return (
    <div className={styles.mainContent}>
      <div className={styles.mainHeader}>
        <div className={styles.headerContent}>
          <div className={styles.assignmentHeader}>
            <div className={styles.headerToggle} onClick={() => setHeaderCollapsed(!headerCollapsed)}>
              {headerCollapsed ? '展开作业信息' : '折叠作业信息'}
            </div>
            
            {!headerCollapsed && (
              <>
                <div className={styles.headerMain}>
                  <h1 className={styles.assignmentTitle}>
                    {assignment.title}
                  </h1>
                  <div className={styles.assignmentMeta}>
                    <span className={styles.typeBadge}>{assignment.type}</span>
                    <span className={styles.dueTime}>
                      {t('assignment.dueTime')}: {new Date(assignment.dueTime).toLocaleString()}
                    </span>
                  </div>
                </div>
                
                {selectedStudent && (
                  <div className={styles.studentHeader}>
                    <h2 className={styles.studentName}>
                      {selectedStudent.studentName}
                    </h2>
                    {selectedStudent.submission && (
                      <div className={styles.submissionInfo}>
                        <span className={styles.submissionCount}>
                          {t('assignment.submissionCount')}: {selectedStudent.submission.submissionCount}
                        </span>
                        <span className={styles.submissionDate}>
                          {new Date(selectedStudent.submission.submittedAt).toLocaleString()}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      
      <div className={styles.contentArea}>
        <div className={styles.contentGrid}>
          <div className={styles.submissionSection}>
            <div className={styles.sectionHeader}>
              <h3 className={styles.sectionTitle}>
                {t('assignment.submission')}
              </h3>
            </div>
            <div className={styles.sectionContent}>
              <SubmissionSection student={selectedStudent}/>
            </div>
          </div>
          
          <div className={styles.reviewSection}>
            <div className={styles.sectionHeader}>
              <h3 className={styles.sectionTitle}>
                {t('assignment.grading')}
              </h3>
            </div>
            <div className={styles.sectionContent}>
              <ReviewSection student={selectedStudent}/>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
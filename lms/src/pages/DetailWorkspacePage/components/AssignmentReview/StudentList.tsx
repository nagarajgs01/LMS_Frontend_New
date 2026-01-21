import React from "react";
import {useTranslation} from "react-i18next";
import styles from "./StudentList.module.scss";
import {useAssignmentReviewStore} from "../../stores/useAssignmentReviewStore";

const STATUS_COLORS: Record<string, string> = {
  'not-submitted': '#e53e3e',
  'submitted': '#3182ce',
  'graded': '#38a169',
};

export const StudentList: React.FC = () => {
  const {t} = useTranslation('detailWorkspace');
  
  const {
    assignment,
    selectedStudentId,
    setSelectedStudentId,
    getStudentSubmissionStatus
  } = useAssignmentReviewStore();
  
  return (
    <div className={styles.studentList}>
      {assignment.studentStates.map((student) => {
        const status = getStudentSubmissionStatus(student);
        const isSelected = selectedStudentId === student.studentId;
        
        return (
          <button
            key={student.studentId}
            className={`${styles.studentItem} ${isSelected ? styles.selected : ''}`}
            onClick={() => setSelectedStudentId(student.studentId)}
          >
            <div className={styles.studentInfo}>
              <span className={styles.studentName}>{student.studentName}</span>
              {student.submission && (
                <span className={styles.submissionTime}>
                  {new Date(student.submission.submittedAt).toLocaleDateString()}
                </span>
              )}
            </div>
            
            <div className={styles.statusIndicator}>
              <span
                className={styles.statusDot}
                style={{backgroundColor: STATUS_COLORS[status] || '#94a3b8'}}
              />
              <span className={styles.statusText}>
                {t(`assignmentReview.status.${status}`)}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
};

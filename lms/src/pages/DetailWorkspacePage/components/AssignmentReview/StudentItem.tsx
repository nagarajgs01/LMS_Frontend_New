import React from "react";
import {useTranslation} from "react-i18next";
import styles from "./StudentItem.module.scss";
import {useAssignmentReviewStore} from "../../stores/useAssignmentReviewStore";
import {StudentEntity, SubmissionEntity} from "@/pages/DetailWorkspacePage/config";

const STATUS_COLORS: Record<string, string> = {
  'not-submitted': '#e53e3e',
  'submitted': '#3182ce',
  'graded': '#38a169',
};

interface StudentItemProps {
  student: StudentEntity;
  selected: boolean;
  onSelected: (studentId: string) => void;
}

export const StudentItem: React.FC<StudentItemProps> = ({
                                                          student,
                                                          selected,
                                                          onSelected,
                                                        }) => {
  const {t} = useTranslation('detailWorkspace');
  
  const {getRelated} = useAssignmentReviewStore();
  const submission = React.useMemo(() => {
    const submission: SubmissionEntity = getRelated("students", student.id, "studentSubmissions")[0];
    if (submission) return submission;
    return null;
  }, [student, getRelated]);
  
  const submissionStatus = React.useMemo(() => {
    if (submission === null) return 'not-submitted';
    const reviewed = getRelated("submissions", submission?.id, "submissionReviews").length > 0;
    return reviewed ? 'graded' : 'submitted';
  }, [submission, getRelated])
  
  return (
    <button
      key={student.id}
      className={`${styles.studentItem} ${selected ? styles.selected : ''}`}
      onClick={() => {
        onSelected(student.id);
      }}
    >
      <div className={styles.studentInfo}>
        <span className={styles.studentName}>{student.studentName}</span>
        {submission !== null && (
          <span className={styles.submissionTime}>
            {new Date(submission.submittedAt).toLocaleDateString()}
          </span>
        )}
      </div>
      
      <div className={styles.statusIndicator}>
        <span
          className={styles.statusDot}
          style={{backgroundColor: STATUS_COLORS[submissionStatus] || '#94a3b8'}}
        />
        <span className={styles.statusText}>
          {t(`assignmentReview.status.${submissionStatus}`)}
        </span>
      </div>
    </button>
  );
};

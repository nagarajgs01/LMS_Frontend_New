import React from "react";
import {useTranslation} from "react-i18next";
import styles from "./StudentList.module.scss";
import {StudentState} from "../../../../types/assignment";

interface StudentListProps {
  students: StudentState[];
  selectedStudentId: string | null;
  onSelectStudent: (studentId: string) => void;
  getStatus: (student: StudentState) => string;
}

const STATUS_COLORS: Record<string, string> = {
  'not-submitted': '#e53e3e',
  'submitted': '#3182ce',
  'graded': '#38a169',
};

export const StudentList: React.FC<StudentListProps> = ({
                                                          students,
                                                          selectedStudentId,
                                                          onSelectStudent,
                                                          getStatus,
                                                        }) => {
  const {t} = useTranslation('course');
  
  return (
    <div className={styles.studentList}>
      {students.map((student) => {
        const status = getStatus(student);
        const isSelected = selectedStudentId === student.studentId;
        
        return (
          <button
            key={student.studentId}
            className={`${styles.studentItem} ${isSelected ? styles.selected : ''}`}
            onClick={() => onSelectStudent(student.studentId)}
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
                {t(`assignment.status.${status}`)}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
};

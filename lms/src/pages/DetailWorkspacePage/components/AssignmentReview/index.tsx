import React, {useState} from "react";
import styles from "./index.module.scss";
import {MainContent} from "./MainContent";
import {useTranslation} from "react-i18next";
import {StudentItem} from "@/pages/DetailWorkspacePage/components/AssignmentReview/StudentItem";
import {useAssignmentReviewStore} from "@/pages/DetailWorkspacePage/stores/useAssignmentReviewStore";
import {PropertyForm} from "@/components/PropertyForm";
import {StudentEntity} from "@/pages/DetailWorkspacePage/config";

export const AssignmentReview: React.FC = () => {
  const {t} = useTranslation('detailWorkspace');
  const {assignment, getRelated} = useAssignmentReviewStore();
  
  const students: StudentEntity[] = React.useMemo(() => {
    return getRelated("assignments", assignment.id, "assignmentStudents");
  }, [assignment, getRelated]);
  
  const [selectedStudentId, setSelectedStudentId] = useState("");
  
  return (
    <div className={styles.container}>
      <div className={styles.sidebar}>
        <PropertyForm
          title={`${t('assignmentReview.students')}: ${students.length}`}
        >
          {students.map((student) => (
            <StudentItem student={student}
                         selected={student.id === selectedStudentId}
                         onSelected={(studentId) => {
                           setSelectedStudentId(studentId);
                         }}
            />
          ))}
        </PropertyForm>
      </div>
      {selectedStudentId !== "" ?
        <MainContent selectedStudentId={selectedStudentId}/> :
        <React.Fragment>
          <div className={styles.noStudent}>
            <span>No selected student</span>
          </div>
        </React.Fragment>
      }
    </div>
  );
};
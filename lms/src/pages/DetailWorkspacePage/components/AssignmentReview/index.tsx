import React, { useMemo, useState } from "react";
import styles from "./index.module.scss";
import { MainContent } from "./MainContent";
import { useTranslation } from "react-i18next";
import { StudentItem } from "./StudentItem";
import { useAssignmentReviewStore } from "../../stores/useAssignmentReviewStore";
import { PropertyForm } from "@/components/PropertyForm";
import { StudentEntity, SubmissionEntity } from "@/pages/DetailWorkspacePage/config";

export const AssignmentReview: React.FC = () => {
  const { t } = useTranslation('detailWorkspace');
  const { assignment, getRelated } = useAssignmentReviewStore();

  const students: StudentEntity[] = useMemo(() => {
    const list = getRelated("assignments", assignment.id, "assignmentStudents") as StudentEntity[];
    return [...list].sort((a, b) => a.name.localeCompare(b.name));
  }, [assignment, getRelated]);

  const submissions: SubmissionEntity[] = useMemo(() => {
    return getRelated("assignments", assignment.id, "assignmentSubmissions");
  }, [assignment, getRelated]);

  const submissionByStudentName = useMemo(() => {
    const map = new Map<string, SubmissionEntity>();
    submissions.forEach(s => map.set(s.studentName, s));
    return map;
  }, [submissions]);

  const [selectedStudentName, setSelectedStudentName] = useState<string | null>(null);

  return (
    <div className={styles.container}>
      <div className={styles.sidebar}>
        <PropertyForm title={`${t('assignmentReview.submissions')}: ${students.length}`}>
          {students.map(student => (
            <StudentItem
              key={student.id}
              student={student}
              submission={submissionByStudentName.get(student.name) || null}
              selected={student.name === selectedStudentName}
              onSelected={setSelectedStudentName}
            />
          ))}
        </PropertyForm>
      </div>

      {selectedStudentName ? (
        <MainContent
          studentName={selectedStudentName}
          submission={submissionByStudentName.get(selectedStudentName) || null}
        />
      ) : (
        <div className={styles.noStudent}>
          <span>No selected student</span>
        </div>
      )}
    </div>
  );
};

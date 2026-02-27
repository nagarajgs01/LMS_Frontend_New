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

  const [filter, setFilter] = useState<
    "ALL" | "SUBMITTED" | "LATE" | "NONE"
  >("ALL");

  const submissionByStudentName = useMemo(() => {
    const map = new Map<string, SubmissionEntity>();
    submissions.forEach(s => map.set(s.studentName, s));
    return map;
  }, [submissions]);

  const submittedCount = useMemo(() => {
    return students.filter((student) => {
      const submission = submissionByStudentName.get(student.name);
      return submission && !submission.isLate;
    }).length;
  }, [students, submissionByStudentName]);

  const lateCount = useMemo(() => {
    return students.filter((student) => {
      const submission = submissionByStudentName.get(student.name);
      return submission && submission.isLate;
    }).length;
  }, [students, submissionByStudentName]);

  const noneCount = useMemo(() => {
    return students.filter((student) => {
      const submission = submissionByStudentName.get(student.name);
      return !submission;
    }).length;
  }, [students, submissionByStudentName]);

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const submission = submissionByStudentName.get(student.name);

      if (filter === "ALL") return true;

      if (filter === "NONE") return !submission;

      if (filter === "SUBMITTED") {
        return submission && !submission.isLate;
      }

      if (filter === "LATE") {
        return submission && submission.isLate;
      }

      return true;
    });
  }, [students, submissionByStudentName, filter]);

  const [selectedStudentName, setSelectedStudentName] = useState<string | null>(null);

  return (
    <div className={styles.container}>
      <div className={styles.sidebar}>
        <PropertyForm
          title={`${t('assignmentReview.submissions')}: ${filteredStudents.length}`}
        >
          <div style={{ marginBottom: 12 }}>
            <select
              value={filter}
              onChange={(e) =>
                setFilter(e.target.value as "ALL" | "SUBMITTED" | "LATE" | "NONE")
              }
              style={{
                width: "100%",
                padding: "8px 10px",
                borderRadius: 8,
                border: "1px solid rgba(0,0,0,0.12)",
                fontWeight: 500,
              }}
            >
              <option value="ALL">
                All ({students.length})
              </option>
              <option value="SUBMITTED">
                Submitted ({submittedCount})
              </option>
              <option value="LATE">
                Late Submitted ({lateCount})
              </option>
              <option value="NONE">
                No Submission ({noneCount})
              </option>
            </select>
          </div>
          {filteredStudents.map(student => (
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

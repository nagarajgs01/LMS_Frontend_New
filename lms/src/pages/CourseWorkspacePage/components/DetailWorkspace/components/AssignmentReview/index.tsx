import React, {useState} from "react";
import {useTranslation} from "react-i18next";
import RichTextEditor from "@/components/RichTextEditor";
import styles from "./index.module.scss";
import {StudentState, ReviewState} from "../../../../types/assignment";
import {formatFileSize} from "@/utils/formats/fileSize";
import {DEFAULT_ASSIGNMENT_FOR_REVIEW} from "../../../../constants";
import {AssignmentForReview} from "../../../../types";
import {AssignmentReviewStore,useAssignmentReviewStore} from "../../stores/useAssignmentReviewStore";
import {DetailWorkspaceConfig} from "../../../../config";

export const AssignmentReview: React.FC = () => {
  const {t} = useTranslation("course");
  
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  
  const [grade, setGrade] = useState<string>("");
  const [teacherComment, setTeacherComment] = useState("");
  
  const [assignment, setAssignment] = useState({...DEFAULT_ASSIGNMENT_FOR_REVIEW});
  
  const selectedStudent = selectedStudentId
    ? assignment.studentStates.find(s => s.studentId === selectedStudentId)
    : assignment.studentStates[0];
  
  React.useEffect(() => {
    if (selectedStudent?.review) {
      setGrade(selectedStudent.review.grade.toString());
      setTeacherComment(selectedStudent.review.teacherComment);
    } else {
      setGrade("");
      setTeacherComment("");
    }
  }, [selectedStudent]);
  
  const handleSave = () => {
    if (!selectedStudent) return;
    
    const review: ReviewState = {
      grade: parseFloat(grade) || 0,
      teacherComment,
      gradedAt: new Date().toISOString(),
    };
  };
  
  const getSubmissionStatus = (student: StudentState) => {
    if (!student.submission) return "not-submitted";
    if (student.review) return "graded";
    return "submitted";
  };
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case "not-submitted":
        return "#e53e3e";
      case "submitted":
        return "#3182ce";
      case "graded":
        return "#38a169";
      default:
        return "#718096";
    }
  };
  
  return (
    <div className={styles.container}>
      <div className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <h3 className={styles.sidebarTitle}>{t("assignment.students")}</h3>
          <span className={styles.studentCount}>
            {assignment.studentStates.length}
          </span>
        </div>
        
        <div className={styles.studentList}>
          {assignment.studentStates.map(student => {
            const status = getSubmissionStatus(student);
            const isSelected = selectedStudentId === student.studentId;
            
            return (
              <button
                key={student.studentId}
                className={`${styles.studentItem} ${isSelected ? styles.selected : ""}`}
                onClick={() => {}}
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
                    style={{backgroundColor: getStatusColor(status)}}
                  />
                  <span className={styles.statusText}>
                    {t(`assignment.status.${status}`)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
      
      <div className={styles.mainContent}>
        <div className={styles.headerSection}>
          <div className={styles.assignmentHeader}>
            <h1 className={styles.assignmentTitle}>{assignment.title}</h1>
            <div className={styles.assignmentMeta}>
              <span className={styles.typeBadge}>{assignment.type}</span>
              <span className={styles.dueTime}>
                {t("assignment.dueTime")}: {new Date(assignment.dueTime).toLocaleString()}
              </span>
            </div>
          </div>
          
          <div className={styles.studentHeader}>
            {selectedStudent && (
              <>
                <h2 className={styles.studentName}>{selectedStudent.studentName}</h2>
                {selectedStudent.submission && (
                  <div className={styles.submissionInfo}>
                    <span className={styles.submissionCount}>
                      {t("assignment.submissionCount")}: {selectedStudent.submission.submissionCount}
                    </span>
                    <span className={styles.submissionDate}>
                      {new Date(selectedStudent.submission.submittedAt).toLocaleString()}
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
        
        <div className={styles.contentGrid}>
          <div className={styles.submissionSection}>
            <h3 className={styles.sectionTitle}>{t("assignment.submission")}</h3>
            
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
                    <h4 className={styles.filesTitle}>{t("assignment.submissionFiles")}</h4>
                    <div className={styles.fileList}>
                      {selectedStudent.submission.submissionFiles.map(file => (
                        <a
                          key={file.id}
                          href={""}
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
                {t("assignment.noSubmission")}
              </div>
            )}
          </div>
          
          <div className={styles.reviewSection}>
            <h3 className={styles.sectionTitle}>{t("assignment.grading")}</h3>
            
            <div className={styles.gradeInputGroup}>
              <label className={styles.gradeLabel}>
                {t("assignment.grade")}
              </label>
              <div className={styles.gradeInputWrapper}>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className={styles.gradeInput}
                  placeholder="0-100"
                  disabled={!selectedStudent?.submission}
                />
                <span className={styles.gradeSuffix}>/100</span>
              </div>
            </div>
            
            <div className={styles.commentSection}>
              <label className={styles.commentLabel}>
                {t("assignment.comment")}
              </label>
              <div className={styles.commentEditor}>
                <RichTextEditor
                  content={teacherComment}
                  placeholder={t("assignment.commentPlaceholder")}
                  onChange={setTeacherComment}
                />
              </div>
            </div>
            
            <div className={styles.actionButtons}>
              <button
                className={styles.saveButton}
                onClick={handleSave}
                disabled={true || !selectedStudent?.submission}
              >
                {true ? t("assignment.saving") : t("assignment.saveGrade")}
              </button>
            </div>
            
            {selectedStudent?.review && (
              <div className={styles.previousReview}>
                <h4 className={styles.previousTitle}>{t("assignment.previousGrade")}</h4>
                <div className={styles.previousContent}>
                  <div className={styles.previousGrade}>
                    <span>{selectedStudent.review.grade}</span>
                    <span>/100</span>
                  </div>
                  {selectedStudent.review.teacherComment && (
                    <div className={styles.previousComment}>
                      {selectedStudent.review.teacherComment}
                    </div>
                  )}
                  <div className={styles.gradedTime}>
                    {new Date(selectedStudent.review.gradedAt).toLocaleString()}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export interface AssignmentReviewQuery {
  assignmentId: string;
}

export const AssignmentReviewConfig: DetailWorkspaceConfig<AssignmentForReview, AssignmentReviewQuery, AssignmentReviewStore> = {
  type: "teacher-assignment-review",
  component: AssignmentReview,
  store: useAssignmentReviewStore,
  
  queryFn: (query) => async (context, store) => {
    const {courseInfo, activeUnitIndex} = store;
    return await context.serviceFactory.getAssignmentService().getAssignmentForReview({
      courseCode: courseInfo.courseCode,
      courseUnitId: courseInfo.courseUnits[activeUnitIndex].id,
      assignmentId: query.assignmentId,
    });
  },
  
  queryKey: (query) => (_context, store) => {
    const {courseInfo, activeUnitIndex} = store;
    return ['assignment-submission', query.assignmentId, courseInfo.courseCode, courseInfo.courseUnits[activeUnitIndex].id];
  }
}
import React from "react";
import {useTranslation} from "react-i18next";
import RichTextEditor from "@/components/RichTextEditor";
import styles from "./index.module.scss";
import {StudentState} from "../../../../types/assignment";
import {formatFileSize} from "@/utils/formats/fileSize";
import {AssignmentForReview} from "../../../../types";
import {AssignmentReviewStore, useAssignmentReviewStore} from "../../stores/useAssignmentReviewStore";
import {DetailWorkspaceConfig} from "../../../../config";

export const AssignmentReview: React.FC = () => {
  return (
    <div className={styles.container}>
      <AssignmentReviewSidebar/>
      <AssignmentReviewMain/>
    </div>
  );
};

const AssignmentReviewSidebar: React.FC = () => {
  const {t} = useTranslation('course');
  const assignment = useAssignmentReviewStore((state) => state.assignment);
  const selectedStudentId = useAssignmentReviewStore((state) => state.selectedStudentId);
  const setSelectedStudentId = useAssignmentReviewStore((state) => state.setSelectedStudentId);
  const getStudentSubmissionStatus = useAssignmentReviewStore((state) => state.getStudentSubmissionStatus);
  
  return (
    <div className={styles.sidebar}>
      <div className={styles.sidebarHeader}>
        <h3 className={styles.sidebarTitle}>{t('assignment.students')}</h3>
        <span className={styles.studentCount}>
          {assignment.studentStates.length}
        </span>
      </div>
      
      <StudentList
        students={assignment.studentStates}
        selectedStudentId={selectedStudentId}
        onSelectStudent={setSelectedStudentId}
        getStatus={getStudentSubmissionStatus}
      />
    </div>
  );
};

const AssignmentReviewMain: React.FC = () => {
  const assignment = useAssignmentReviewStore((state) => state.assignment);
  const selectedStudent = useAssignmentReviewStore((state) => state.selectedStudent);
  
  return (
    <div className={styles.mainContent}>
      <div className={styles.headerSection}>
        <AssignmentHeader assignment={assignment}/>
        {selectedStudent && <StudentHeader student={selectedStudent}/>}
      </div>
      
      <div className={styles.contentGrid}>
        <SubmissionSection student={selectedStudent}/>
        <ReviewSection student={selectedStudent}/>
      </div>
    </div>
  );
};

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
                style={{backgroundColor: STATUS_COLORS[status] || '#718096'}}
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

interface AssignmentHeaderProps {
  assignment: AssignmentForReview;
}

export const AssignmentHeader: React.FC<AssignmentHeaderProps> = ({assignment}) => {
  const {t} = useTranslation('course');
  
  return (
    <div className={styles.assignmentHeader}>
      <h1 className={styles.assignmentTitle}>{assignment.title}</h1>
      <div className={styles.assignmentMeta}>
        <span className={styles.typeBadge}>{assignment.type}</span>
        <span className={styles.dueTime}>
          {t('assignment.dueTime')}: {new Date(assignment.dueTime).toLocaleString()}
        </span>
      </div>
    </div>
  );
};

interface StudentHeaderProps {
  student: StudentState | null;
}

export const StudentHeader: React.FC<StudentHeaderProps> = ({student}) => {
  const {t} = useTranslation('course');
  
  if (!student) return null;
  
  return (
    <div className={styles.studentHeader}>
      <h2 className={styles.studentName}>{student.studentName}</h2>
      {student.submission && (
        <div className={styles.submissionInfo}>
          <span className={styles.submissionCount}>
            {t('assignment.submissionCount')}: {student.submission.submissionCount}
          </span>
          <span className={styles.submissionDate}>
            {new Date(student.submission.submittedAt).toLocaleString()}
          </span>
        </div>
      )}
    </div>
  );
};

interface SubmissionSectionProps {
  student: StudentState | null;
}

export const SubmissionSection: React.FC<SubmissionSectionProps> = ({student}) => {
  const {t} = useTranslation('course');
  
  return (
    <div className={styles.submissionSection}>
      <h3 className={styles.sectionTitle}>{t('assignment.submission')}</h3>
      
      {student?.submission ? (
        <>
          <div className={styles.submissionContent}>
            <div
              className={styles.contentPreview}
              dangerouslySetInnerHTML={{__html: student.submission.submissionContent}}
            />
          </div>
          
          {student.submission.submissionFiles.length > 0 && (
            <div className={styles.submissionFiles}>
              <h4 className={styles.filesTitle}>{t('assignment.submissionFiles')}</h4>
              <div className={styles.fileList}>
                {student.submission.submissionFiles.map((file) => (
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
    </div>
  );
};

interface ReviewSectionProps {
  student: StudentState | null;
}

export const ReviewSection: React.FC<ReviewSectionProps> = ({student}) => {
  const {t} = useTranslation('course');
  const draftReview = useAssignmentReviewStore((state) => state.draftReview);
  const setDraftGrade = useAssignmentReviewStore((state) => state.setDraftGrade);
  const setDraftTeacherComment = useAssignmentReviewStore((state) => state.setDraftTeacherComment);
  const updateStudentReview = useAssignmentReviewStore((state) => state.updateStudentReview);
  
  const handleSave = React.useCallback(async () => {
    if (!student || !student.submission) return;
    
    const review = {
      grade: parseFloat(draftReview.grade) || 0,
      teacherComment: draftReview.teacherComment,
      gradedAt: new Date().toISOString(),
    };
    
    await updateStudentReview(student.studentId, review);
  }, [student, draftReview, updateStudentReview]);
  
  return (
    <div className={styles.reviewSection}>
      <h3 className={styles.sectionTitle}>{t('assignment.grading')}</h3>
      
      <div className={styles.gradeInputGroup}>
        <label className={styles.gradeLabel}>
          {t('assignment.grade')}
        </label>
        <div className={styles.gradeInputWrapper}>
          <input
            type="number"
            min="0"
            max="100"
            step="0.5"
            value={draftReview.grade}
            onChange={(e) => setDraftGrade(e.target.value)}
            className={styles.gradeInput}
            placeholder="0-100"
            disabled={!student?.submission || draftReview.isSaving}
          />
          <span className={styles.gradeSuffix}>/100</span>
        </div>
      </div>
      
      <div className={styles.commentSection}>
        <label className={styles.commentLabel}>
          {t('assignment.comment')}
        </label>
        <div className={styles.commentEditor}>
          <RichTextEditor
            content={draftReview.teacherComment}
            placeholder={t('assignment.commentPlaceholder')}
            onChange={setDraftTeacherComment}
            disabled={!student?.submission || draftReview.isSaving}
          />
        </div>
      </div>
      
      <div className={styles.actionButtons}>
        <button
          className={styles.saveButton}
          onClick={handleSave}
          disabled={!student?.submission || draftReview.isSaving}
        >
          {draftReview.isSaving
            ? t('assignment.saving')
            : t('assignment.saveGrade')}
        </button>
      </div>
      
      {student?.review && !draftReview.isSaving && (
        <div className={styles.previousReview}>
          <h4 className={styles.previousTitle}>{t('assignment.previousGrade')}</h4>
          <div className={styles.previousContent}>
            <div className={styles.previousGrade}>
              <span>{student.review.grade}</span>
              <span>/100</span>
            </div>
            {student.review.teacherComment && (
              <div className={styles.previousComment}>
                {student.review.teacherComment}
              </div>
            )}
            <div className={styles.gradedTime}>
              {new Date(student.review.gradedAt).toLocaleString()}
            </div>
          </div>
        </div>
      )}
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
    return ['assignment-review', query.assignmentId, courseInfo.courseCode, courseInfo.courseUnits[activeUnitIndex].id];
  }
}
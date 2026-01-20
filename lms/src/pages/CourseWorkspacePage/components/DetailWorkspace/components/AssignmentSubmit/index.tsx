import React from "react";
import {useTranslation} from "react-i18next";
import styles from "./index.module.scss";
import {AssignmentForStudent} from "../../../../types";
import {
  StudentAssignmentStore,
  useStudentAssignmentStore
} from "../../stores/useStudentAssignmentStore";
import {DetailWorkspaceConfig} from "../../../../config";
import {AssignmentHeader} from "./AssignmentHeader";
import {AssignmentDescription} from "./AssignmentDescription";
import {AttachmentsSection} from "./AttachmentsSection";
import {SubmissionForm} from "./SubmissionForm";

export const AssignmentSubmit: React.FC = () => {
  const {t} = useTranslation("course");
  const store = useStudentAssignmentStore();
  
  const {
    assignment,
    submissionContent,
    submissionFiles,
    isSubmitting,
    isEditing,
    errors,
    setSubmissionContent,
    removeSubmissionFile,
    startEditing,
    cancelEditing,
    submitAssignment
  } = store;
  
  const handleSubmit = () => {
    // TODO: Pass actual context from props or higher component
    submitAssignment({ /* context */});
  };
  
  return (
    <div className={styles.container}>
      <AssignmentHeader assignment={assignment} t={t}/>
      
      <AssignmentDescription description={assignment.description} t={t}/>
      
      {assignment.attachments && assignment.attachments.length > 0 && (
        <AttachmentsSection attachments={assignment.attachments} t={t}/>
      )}
      
      <SubmissionForm
        assignment={assignment}
        submissionContent={submissionContent}
        submissionFiles={submissionFiles}
        isEditing={isEditing}
        isSubmitting={isSubmitting}
        errors={errors}
        onContentChange={setSubmissionContent}
        onFileUpload={() => {
        }} // TODO: Implement
        onFileRemove={removeSubmissionFile}
        onSubmit={handleSubmit}
        onStartEdit={startEditing}
        onCancelEdit={cancelEditing}
        t={t}
      />
    </div>
  );
};

export interface StudentAssignmentQuery {
  assignmentId: string;
}

export const StudentAssignmentConfig: DetailWorkspaceConfig<AssignmentForStudent, StudentAssignmentQuery, StudentAssignmentStore> = {
  type: "student-assignment",
  component: AssignmentSubmit,
  store: useStudentAssignmentStore,
  
  queryFn: (query) => async (context, store) => {
    const {courseInfo, activeUnitIndex} = store;
    return await context.serviceFactory.getAssignmentService().getAssignmentForStudent({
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
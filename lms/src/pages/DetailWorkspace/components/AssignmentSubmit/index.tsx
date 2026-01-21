import React from "react";
import {useTranslation} from "react-i18next";
import styles from "./index.module.scss";
import {
  useStudentAssignmentStore
} from "../../stores/useStudentAssignmentStore";
import {AssignmentHeader} from "./AssignmentHeader";
import {AssignmentDescription} from "./AssignmentDescription";
import {AttachmentsSection} from "./AttachmentsSection";
import {SubmissionForm} from "./SubmissionForm";
import {DetailWorkspaceConfig} from "../../types";
import {MockServiceFactory} from "@/pages/CourseWorkspacePage/api/mocks";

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
    submitAssignment(/* context */);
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
  courseCode: string;
  courseUnitId: string;
}

const serviceFactory = new MockServiceFactory();

export const StudentAssignmentConfig: DetailWorkspaceConfig<"student-assignment"> = {
  type: "student-assignment",
  component: AssignmentSubmit,
  store: useStudentAssignmentStore,
  
  queryFn: (query) => async () => {
    return await serviceFactory.getAssignmentService().getAssignmentForStudent({
      courseCode: query.courseCode,
      courseUnitId: query.courseUnitId,
      assignmentId: query.assignmentId,
    });
  },
  
  queryKey: (query) => {
    return ['assignment-submission', query.assignmentId, query.courseCode, query.courseUnitId];
  }
}
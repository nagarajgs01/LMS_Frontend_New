import React from "react";
import styles from "./index.module.scss";
import {
  useStudentAssignmentStore
} from "../../stores/useStudentAssignmentStore";
import {AssignmentHeader} from "./AssignmentHeader";
import {AssignmentDescription} from "./AssignmentDescription";
import {AttachmentsSection} from "./AttachmentsSection";
import {SubmissionForm} from "./SubmissionForm";
import {DetailWorkspaceConfig} from "../../types";
import {MockServiceFactory} from "../../api/endpoints";

export const AssignmentSubmit: React.FC = () => {
  return (
    <div className={styles.container}>
      <AssignmentHeader/>
      
      <AssignmentDescription/>
      
      <AttachmentsSection/>
      
      <SubmissionForm/>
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
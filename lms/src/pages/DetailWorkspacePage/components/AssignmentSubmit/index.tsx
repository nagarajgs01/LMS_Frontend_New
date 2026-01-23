import React from "react";
import styles from "./index.module.scss";
import {useAssignmentSubmitStore} from "../../stores/useAssignmentSubmitStore";
import {Header} from "./Header";
import {SubmissionForm} from "./SubmissionForm";
import {DetailWorkspaceConfig} from "../../types";
import {MockServiceFactory} from "../../api";
import {useTranslation} from "react-i18next";
import {PropertyForm} from "@/components/PropertyForm";
import ReactMarkdown from "react-markdown";
import {FileEntity} from "@/pages/DetailWorkspacePage/config";
import {FileSection} from "@/components/FileSection";

export const AssignmentSubmit: React.FC = () => {
  const {t} = useTranslation("detailWorkspace");
  const {assignment, getRelated} = useAssignmentSubmitStore();
  console.log(JSON.stringify(useAssignmentSubmitStore(), null, 2));
  
  const attachments = React.useMemo(() => {
    const a: FileEntity[] = getRelated("assignments", assignment.id, "assignmentFiles");
    return a;
  }, [assignment.id, getRelated]);
  
  const files = React.useMemo(() => {
    return attachments.map(a => {
      return {
        ...a,
        uploadedAt: a.createdAt.toISOString().substring(0, 10),
      };
    });
  }, [attachments]);
  
  return (
    <div className={styles.container}>
      <Header/>
      
      <PropertyForm title={t("assignment.description")}>
        <ReactMarkdown>{assignment.description}</ReactMarkdown>
      </PropertyForm>
      
      {attachments.length > 0 && (
        <PropertyForm title={t("assignment.attachments")}>
          <FileSection files={files}
                       disabled={true}
                       uploadFunction={async () => ""}
                       onUploaded={() => {
                       }}/>
        </PropertyForm>
      )}
      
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
  store: useAssignmentSubmitStore,
  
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
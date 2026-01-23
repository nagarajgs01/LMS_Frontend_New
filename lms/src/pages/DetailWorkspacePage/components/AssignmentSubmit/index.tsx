import React from "react";
import styles from "./index.module.scss";
import {useAssignmentSubmitStore} from "../../stores/useAssignmentSubmitStore";
import {Header} from "./Header";
import {DetailWorkspaceConfig} from "../../types";
import {MockServiceFactory} from "../../api";
import {useTranslation} from "react-i18next";
import {PropertyForm} from "@/components/PropertyForm";
import ReactMarkdown from "react-markdown";
import {FileEntity, SubmissionEntity} from "@/pages/DetailWorkspacePage/config";
import {FileSection} from "@/components/FileSection";
import {DictionaryArea} from "@/components/DictionaryArea";
import {RichTextEditor} from "@/components/RichTextEditor";

export const AssignmentSubmit: React.FC = () => {
  const {t} = useTranslation("detailWorkspace");
  const {assignment, getRelated} = useAssignmentSubmitStore();
  
  const attachments = React.useMemo(() => {
    const a: FileEntity[] = getRelated("assignments", assignment.id, "assignmentFiles");
    return a;
  }, [assignment.id, getRelated]);
  
  const submission = React.useMemo(() => {
    const s: SubmissionEntity = getRelated("assignments", assignment.id, "assignmentSubmissions")[0];
    if (!s) return null;
    return s;
  }, [assignment, getRelated]);
  
  const files = React.useMemo(() => {
    return attachments.map(a => {
      return {
        ...a,
        uploadedAt: a.createdAt.toISOString().substring(0, 10),
      };
    });
  }, [attachments]);
  
  const settings = React.useMemo(() => {
    const result: Record<string, string> = {};
    result[t("assignment.allowLateSubmission")] = assignment.settings.allowLateSubmission ? t("common.yes") : t("common.no");
    result[t("assignment.allowedResubmissionCount")] = assignment.settings.allowedResubmissionCount.toFixed();
    if (submission !== null) {
      result[t("assignment.remainingResubmissions")] = Math.max(0, assignment.settings.allowedResubmissionCount - (submission.submissionCount)).toFixed();
    }
    return result;
  }, [assignment]);
  
  return (
    <div className={styles.container}>
      <Header/>
      
      <PropertyForm title={t("assignment.description")}>
        <ReactMarkdown>{assignment.description}</ReactMarkdown>
      </PropertyForm>
      
      {files.length > 0 && (
        <PropertyForm title={t("assignment.attachments")}>
          <FileSection files={files}
                       disabled={true}
                       uploadFunction={async () => ""}
                       onUploaded={() => {
                       }}/>
        </PropertyForm>
      )}
      
      <PropertyForm title={t("assignmentSubmit.submit")}
                    transparent={true}>
        <RichTextEditor/>
      </PropertyForm>
      
      <PropertyForm title={t("assignment.uploadFile")}
                    transparent={true}>
        <FileSection files={[]}
                     uploadFunction={async () => ""}
                     onUploaded={() => {
                     }}/>
      </PropertyForm>
      
      <DictionaryArea dictionary={settings}/>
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
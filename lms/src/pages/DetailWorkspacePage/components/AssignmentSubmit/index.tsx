import React from "react";
import styles from "./index.module.scss";
import {useAssignmentSubmitStore} from "../../stores/useAssignmentSubmitStore";
import {Header} from "./Header";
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
  
  const submission = React.useMemo(() => {
    const s: SubmissionEntity = getRelated("assignments", assignment.id, "assignmentSubmissions")[0];
    if (!s) return null;
    return s;
  }, [assignment, getRelated]);
  
  const attachments = React.useMemo(() => {
    const att: FileEntity[] = getRelated("assignments", assignment.id, "assignmentFiles");
    return att.map(a => {
      return {
        ...a,
        uploadedAt: a.createdAt.toISOString().substring(0, 10),
      };
    });
  }, [assignment.id]);
  
  const submissionFiles = React.useMemo(() => {
    if (submission === null) return Array<{
      id: string;
      name: string;
      type: string;
      size: number;
      uploadedAt: string;
    }>();
    const su: FileEntity[] = getRelated("submissions", submission.id, "submissionFiles");
    return su.map(s => {
      return {
        ...s,
        uploadedAt: s.createdAt.toISOString().substring(0, 10),
      };
    });
  }, [submission]);
  
  const settings = React.useMemo(() => {
    const result: Record<string, string> = {};
    result[t("assignment.allowLateSubmission")] = assignment.settings.allowLateSubmission ? t("common.yes") : t("common.no");
    result[t("assignment.allowedResubmissionCount")] = assignment.settings.allowedResubmissionCount.toFixed();
    if (submission !== null) {
      result[t("assignment.remainingResubmissions")] = Math.max(0, assignment.settings.allowedResubmissionCount - (submission.submissionCount)).toFixed();
    }
    return result;
  }, [assignment, submission]);
  
  return (
    <div className={styles.container}>
      <Header/>
      
      <div className={styles.horizontalDivider}/>
      
      <PropertyForm title={t("assignment.description")}>
        <ReactMarkdown>{assignment.description}</ReactMarkdown>
      </PropertyForm>
      
      {attachments.length > 0 && (
        <PropertyForm title={t("assignment.attachments")}>
          <FileSection files={attachments}
                       disabled={true}
                       uploadFunction={async () => ""}
                       onUploaded={() => {
                       }}/>
        </PropertyForm>
      )}
      
      <div className={styles.horizontalDivider}/>
      
      <PropertyForm title={t("assignmentSubmit.submit")}
                    transparent={true}>
        <RichTextEditor/>
      </PropertyForm>
      
      <PropertyForm title={t("assignment.uploadFile")}>
        <FileSection files={submissionFiles}
                     uploadFunction={async () => ""}
                     onUploaded={() => {
                     }}/>
      </PropertyForm>
      
      <DictionaryArea dictionary={settings}/>
    </div>
  );
};
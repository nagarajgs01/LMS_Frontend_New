import React from "react";
import styles from "./SubmissionForm.module.scss";
import { useAssignmentSubmitStore } from "../../stores/useAssignmentSubmitStore";
import { useTranslation } from "react-i18next";
import { FileEntity, SubmissionEntity } from "@/pages/DetailWorkspacePage/config";
import { PropertyForm } from "@/components/PropertyForm";
import { RichTextEditor } from "@/components/RichTextEditor";
import { FileSection } from "@/components/FileSection";
import { DictionaryArea } from "@/components/DictionaryArea";
import ReactMarkdown from "react-markdown";
import { ActionButtons } from "./ActionButtons";
import { submissionApiService } from "@/apis/services/submission-api";


export const SubmissionForm: React.FC = () => {
  const { t } = useTranslation("detailWorkspace");
  const { assignment, getRelated } = useAssignmentSubmitStore();

  const submission = React.useMemo(() => {
    const s: SubmissionEntity = getRelated("assignments", assignment.id, "assignmentSubmissions")[0];
    if (!s) return null;
    return s;
  }, [assignment, getRelated]);

  const [editorContent, setEditorContent] = React.useState(
    submission?.submissionContent ?? ""
  );

  type LocalFile = {
    id: string;
    file: File;
  };

  const [selectedFiles, setSelectedFiles] = React.useState<LocalFile[]>([]);


  const submissionFiles = React.useMemo(() => {
    if (submission === null) return Array<{
      id: number;
      filename: string;
      mimeType: string;
      fileSize: number;
      updatedAt: Date;
    }>();
    const su: FileEntity[] = getRelated("submissions", submission.id, "submissionFiles");
    return su.map(s => {
      return {
        ...s,
      };
    });
  }, [submission]);

  const settings = React.useMemo(() => {
    const result: Record<string, string> = {};
    if (submission === null) {
      result[t("assignment.allowLateSubmission")] = assignment.settings.allowLateSubmission ? t("common.yes") : t("common.no");
      result[t("assignment.allowedResubmissionCount")] = assignment.settings.allowedResubmissionCount.toFixed();
    } else {
      result[t("assignmentSubmit.submittedAt")] = submission.updatedAt.toLocaleString();
      result[t("assignment.remainingResubmissions")] = Math.max(0, assignment.settings.allowedResubmissionCount - (submission.submissionCount)).toFixed();
    }
    return result;
  }, [assignment, submission]);
  const hasSubmitted = submission !== null;

  const allowedResubmissions =
    assignment.settings.allowedResubmissionCount;

  const submissionCount =
    submission?.submissionCount ?? 0;

  const isPublished = Number(assignment.gradePublish) === 1;

  const canResubmit =
    hasSubmitted &&
    submissionCount < allowedResubmissions &&
    !isPublished;

  const isEditable = !hasSubmitted || canResubmit;


  return (
    <div className={styles.submissionSection}>
      {!isEditable ? (
        <>
          <PropertyForm title={t("assignmentSubmit.submissionContent")}>
            <ReactMarkdown>{submission!.submissionContent}</ReactMarkdown>
          </PropertyForm>

          {submissionFiles.length > 0 && (
            <PropertyForm>
              <FileSection
                files={submissionFiles}
                uploadFunction={async () => ""}
                onUploaded={() => { }}
                disabled={true}
              />
            </PropertyForm>
          )}
        </>
      ) : (
        <>
          <PropertyForm title={t("assignmentSubmit.submit")}>
            <RichTextEditor
              content={editorContent}
              onChange={setEditorContent}
            />
          </PropertyForm>

          <PropertyForm title={t("assignment.uploadFile")}>
            <FileSection
              files={selectedFiles.map(f => ({
                id: f.id,
                filename: f.file.name,
                mimeType: f.file.type,
                fileSize: f.file.size,
                updatedAt: new Date(),
              }))}
              uploadFunction={async (file, abortSignal) => {
                // Simulate local upload success
                const id = crypto.randomUUID();

                setSelectedFiles(prev => [
                  ...prev,
                  {
                    id,
                    file,
                  }
                ]);

                return id; // IMPORTANT: return stable id
              }}
              onUploaded={() => { }}
              onDelete={(file) => {
                setSelectedFiles(prev =>
                  prev.filter(f => f.id !== file.id)
                );
              }}
            />
          </PropertyForm>
        </>
      )}
      <DictionaryArea dictionary={settings} />

      <ActionButtons
        submissionContent={editorContent}
        submission={submission}
        selectedFiles={selectedFiles}
      />

    </div>
  );
};
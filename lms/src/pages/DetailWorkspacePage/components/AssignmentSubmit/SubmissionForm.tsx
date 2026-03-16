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

  type FileState = {
    backendId?: number;
    localId: string;
    isNew: boolean;
    isDeleted: boolean;
    file?: File;
    filename: string;
    mimeType: string;
    fileSize: number;
    updatedAt: Date;
  };

  const [filesState, setFilesState] = React.useState<FileState[]>([]);

  React.useEffect(() => {
    if (!submission) {
      setFilesState([]);
      return;
    }

    const su: FileEntity[] = getRelated(
      "submissions",
      submission.id,
      "submissionFiles"
    );

    const preloaded = su.map(f => ({
      backendId: f.id,
      localId: `backend-${f.id}`,
      isNew: false,
      isDeleted: false,
      filename: f.filename,
      mimeType: f.mimeType,
      fileSize: f.fileSize,
      updatedAt: new Date(f.updatedAt),
    }));

    setFilesState(preloaded);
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
                files={filesState
                  .filter(f => !f.isDeleted)
                  .map(f => ({
                    id: f.localId,
                    filename: f.filename,
                    mimeType: f.mimeType,
                    fileSize: f.fileSize,
                    updatedAt: f.updatedAt,
                  }))
                }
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
              files={filesState
                .filter(f => !f.isDeleted)
                .map(f => ({
                  id: f.localId,
                  filename: f.filename,
                  mimeType: f.mimeType,
                  fileSize: f.fileSize,
                  updatedAt: f.updatedAt,
                }))
              }
              uploadFunction={async (file) => {
                const localId = crypto.randomUUID();

                setFilesState(prev => [
                  ...prev,
                  {
                    localId,
                    isNew: true,
                    isDeleted: false,
                    file,
                    filename: file.name,
                    mimeType: file.type,
                    fileSize: file.size,
                    updatedAt: new Date(),
                  }
                ]);

                return localId;
              }}
              onUploaded={() => { }}
              onDelete={(file) => {
                setFilesState(prev =>
                  prev.map(f =>
                    f.localId === file.id
                      ? { ...f, isDeleted: true }
                      : f
                  )
                );
              }}
            />
          </PropertyForm>
        </>
      )}
      <DictionaryArea dictionary={settings} />

      {isEditable && (
        <ActionButtons
          submissionContent={editorContent}
          submission={submission}
          filesState={filesState}
        />
      )}

    </div>
  );
};
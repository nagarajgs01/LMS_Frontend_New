import React from "react";
import styles from "./index.module.scss";
import { useAssignmentSubmitStore } from "../../stores/useAssignmentSubmitStore";
import { useCourseWorkspaceStore } from "@/pages/CourseWorkspacePage/stores/useCourseWorkspaceStore";
import { Header } from "./Header";
import { useTranslation } from "react-i18next";
import { PropertyForm } from "@/components/PropertyForm";
import ReactMarkdown from "react-markdown";
import { FileEntity } from "@/pages/DetailWorkspacePage/config";
import { FileSection } from "@/components/FileSection";
import { SubmissionForm } from "@/pages/DetailWorkspacePage/components/AssignmentSubmit/SubmissionForm";

export const AssignmentSubmit: React.FC<{ viewOnly?: boolean }> = ({ viewOnly = false }) => {
  const { t } = useTranslation("detailWorkspace");
  const submitStore = useAssignmentSubmitStore();
  const courseStore = useCourseWorkspaceStore();

  const assignmentFromSubmit = submitStore.assignment;

  const assignmentFromCourse = courseStore
    .getAll("assignments")
    .find(a => a.id === assignmentFromSubmit.id);

  const assignment = {
    ...assignmentFromSubmit,
    gradePublish: assignmentFromCourse?.gradePublish ?? assignmentFromSubmit.gradePublish,
  };

  const getRelated = submitStore.getRelated;

  const submission = React.useMemo(() => {
    const s = getRelated("assignments", assignment.id, "assignmentSubmissions")[0];
    return s ?? null;
  }, [assignment, getRelated]);

  const review = React.useMemo(() => {
    if (!submission) return null;
    const r = getRelated("submissions", submission.id, "submissionReviews")[0];
    return r ?? null;
  }, [submission, getRelated]);

  const isPublished = Number(assignment.gradePublish) === 1;
  const submissionTime = new Date("2026-03-01T10:00:00");
  const dueTime = new Date(assignment.dueTime);

  const diff = submissionTime.getTime() - dueTime.getTime();

  const attachments = React.useMemo(() => {
    const att: FileEntity[] = getRelated("assignments", assignment.id, "assignmentFiles");

    return att.map(a => {
      const date = new Date(a.createdAt);

      return {
        ...a,
        uploadedAt: date.toISOString().substring(0, 10),
      };
    });
  }, [assignment.id]);


  return (
    <div className={styles.container}>
      <Header />

      <div className={styles.horizontalDivider} />
      {isPublished && review && (
        <>
          <PropertyForm title="Grade & Feedback">
            <div>
              <strong>Score:</strong> {review?.grade ?? "-"}
            </div>
            <div style={{ marginTop: 8 }}>
              <strong>Feedback:</strong>
              <div>{review?.teacherComment ?? ""}</div>
            </div>
          </PropertyForm>
        </>
      )}


      <PropertyForm title={t("assignment.description")}>
        <ReactMarkdown>{assignment.description}</ReactMarkdown>
      </PropertyForm>

      {attachments.length > 0 && (
        <PropertyForm title={t("assignment.attachments")}>
          <FileSection files={attachments}
            disabled={true}
            uploadFunction={async () => ""}
            onUploaded={() => {
            }} />
        </PropertyForm>
      )}

      <div className={styles.horizontalDivider} />

      {isPublished && (
        <>
          <div className={styles.horizontalDivider} />

          <PropertyForm title="Student Submission">

            {submission?.submissionContent && submission.submissionContent.trim() !== "" ? (
              <ReactMarkdown>
                {submission.submissionContent}
              </ReactMarkdown>
            ) : (
              <div style={{ fontStyle: "italic", color: "#777" }}>
                No written response
              </div>
            )}

            {(() => {
              const submissionFiles = submission
                ? getRelated("submissions", submission.id, "submissionFiles")
                : [];

              return submissionFiles.length > 0 ? (
                <FileSection
                  files={submissionFiles}
                  disabled={true}
                  uploadFunction={async () => ""}
                  onUploaded={() => { }}
                />
              ) : (
                <div style={{ marginTop: 10, fontStyle: "italic", color: "#777" }}>
                  No file attached
                </div>
              );
            })()}

          </PropertyForm>
        </>
      )}


      {!isPublished && <SubmissionForm />}
    </div>
  );
};
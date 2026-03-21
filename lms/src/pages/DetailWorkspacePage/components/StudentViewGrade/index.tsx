import React from "react";
import styles from "../AssignmentSubmit/index.module.scss";
import { useAssignmentEditStore } from "../../stores/useAssignmentEditStore";
import { Header } from "../AssignmentSubmit/Header";
import { useTranslation } from "react-i18next";
import { PropertyForm } from "@/components/PropertyForm";
import ReactMarkdown from "react-markdown";
import { FileSection } from "@/components/FileSection";
import { useCourseWorkspaceStore } from "@/pages/CourseWorkspacePage/stores/useCourseWorkspaceStore";

export const StudentViewGrade: React.FC = () => {
  const { t } = useTranslation("detailWorkspace");
  const { assignment } = useAssignmentEditStore();
  const { closeDetailWorkspace } = useCourseWorkspaceStore();

  const submission = (assignment as any).submission;
  const review = (assignment as any).review;

  const attachments = assignment.attachments || [];

  const lateInfo = React.useMemo(() => {
    if (!submission?.createdAt || !assignment?.dueTime) return null;

    const submissionTime = new Date(submission.createdAt);
    const dueTime = new Date(assignment.dueTime);

    if (submissionTime <= dueTime) return null;

    const diff = submissionTime.getTime() - dueTime.getTime();

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hrs = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);

    return `Late by: ${days}d : ${hrs}h : ${mins}m`;
  }, [submission?.createdAt, assignment?.dueTime]);

  return (
    <div className={styles.container}>
      <Header />

      <div className={styles.horizontalDivider} />

      {/* 🔵 Grade Section */}
      <PropertyForm title="Grade & Feedback">
        <div>
          <strong>Score:</strong> {review?.grade ?? "-"}
        </div>

        {review?.teacherComment && (
          <div style={{ marginTop: 8 }}>
            <strong>Feedback:</strong>
            <div>{review.teacherComment}</div>
          </div>
        )}
      </PropertyForm>

      <div className={styles.horizontalDivider} />

      {/* 🔵 Description */}
      <PropertyForm title={t("assignment.description")}>
        <ReactMarkdown>{assignment.description}</ReactMarkdown>
      </PropertyForm>

      {/* 🔵 Assignment Attachments */}
      {attachments.length > 0 && (
        <PropertyForm title={t("assignment.attachments")}>
          <FileSection
            files={attachments}
            disabled={true}
            uploadFunction={async () => ""}
            onUploaded={() => {}}
          />
        </PropertyForm>
      )}

      <div className={styles.horizontalDivider} />

      {/* 🔵 Submission Time */}
      {submission && (
        <PropertyForm title="Submission Details">
          <div>
            <strong>Submission Time:</strong>{" "}
            {new Date(submission.createdAt).toLocaleString()}
          </div>

          {lateInfo && (
            <div style={{ color: "red", marginTop: 4 }}>
              {lateInfo}
            </div>
          )}
        </PropertyForm>
      )}

      <div className={styles.horizontalDivider} />

      {/* 🔵 Student Submission Files */}
      {submission && submission.files?.length > 0 && (
        <PropertyForm title="Your Files">
          <FileSection
            files={submission.files}
            disabled={true}
            uploadFunction={async () => ""}
            onUploaded={() => {}}
          />
        </PropertyForm>
      )}

      <div className={styles.horizontalDivider} />

      <div style={{ textAlign: "right" }}>
        <button onClick={closeDetailWorkspace}>
          Back
        </button>
      </div>
    </div>
  );
};

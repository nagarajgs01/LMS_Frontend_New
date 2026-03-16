import React from "react";
import styles from "./ActionButtons.module.scss";
import { useTranslation } from "react-i18next";
import { useCourseWorkspaceStore } from "@/pages/CourseWorkspacePage/stores/useCourseWorkspaceStore";
import { submissionApiService } from "@/apis/services/submission-api";
import { useQueryClient } from "@tanstack/react-query";
import { useAssignmentSubmitStore } from "../../stores/useAssignmentSubmitStore";
import { SubmissionEntity } from "@/pages/DetailWorkspacePage/config";
import { useAuth } from "@/contexts/AuthContext"


interface FileState {
  backendId?: number;
  localId: string;
  isNew: boolean;
  isDeleted: boolean;
  file?: File;
  filename: string;
  mimeType: string;
  fileSize: number;
  updatedAt: Date;
}

interface ActionButtonsProps {
  submissionContent: string;
  submission: SubmissionEntity | null;
  filesState: FileState[];
}

export const ActionButtons: React.FC<ActionButtonsProps> = ({
  submissionContent,
  submission,
  filesState,
}) => {
  const { t } = useTranslation("detailWorkspace");
  const queryClient = useQueryClient();

  const { assignment } = useAssignmentSubmitStore();

  const { closeDetailWorkspace } = useCourseWorkspaceStore();
  const { user } = useAuth();


  const handleCancel = () => {
    closeDetailWorkspace();
  };

  const assignmentFromWorkspace = useCourseWorkspaceStore(
    state => state.entities.assignments.byId[assignment.id]
  );

  const isGroupAssignment = Number(assignmentFromWorkspace?.isGroup) === 1;

  const handleSubmit = async () => {
    const hasText = submissionContent.trim().length > 0;

    const hasFiles = filesState.some(f => !f.isDeleted);

    if (!hasText && !hasFiles) {
      alert("Please add text or upload at least one file before submitting.");
      return;
    }

    if (!window.confirm(t("submissionModal.confirmSubmit"))) return;

    try {
      let submissionId = submission?.id;

      if (!submissionId) {

        if (isGroupAssignment) {
          submissionId = await submissionApiService.createGroupSubmission(
            assignment.id,
            user.id
          );
        } else {
          await submissionApiService.createSubmission(
            assignment.id,
            submissionContent
          );

          const response = await submissionApiService.getSubmission(assignment.id);
          submissionId = response?.data?.submission?.id;
        }

        if (!submissionId) {
          throw new Error("Submission created but missing submission id.");
        }

      }

      else {

        if (isGroupAssignment) {
          submissionId = await submissionApiService.createGroupSubmission(
            assignment.id,
            user.id
          );
        } else {
          await submissionApiService.resubmit(
            assignment.id,
            submissionId,
            submissionContent
          );
        }
      }

      const filesToDelete = filesState.filter(
        f => f.isDeleted && f.backendId
      );

      for (const f of filesToDelete) {
        await submissionApiService.deleteFile(
          assignment.id,
          submissionId,
          f.backendId!
        );
      }

      const filesToUpload = filesState
        .filter(f => f.isNew && !f.isDeleted)
        .map(f => f.file!)
        .filter(Boolean);

      if (filesToUpload.length > 0) {
        await submissionApiService.uploadFiles(
          assignment.id,
          submissionId,
          filesToUpload
        );
      }

      await queryClient.invalidateQueries({
        queryKey: ["course-detail"]
      });

      closeDetailWorkspace();

    } catch (err) {
      console.error("Submit failed:", err);
      alert("Submission failed. Please try again.");
    }
  };


  return (
    <div className={styles.footerContainer}>
      <div className={styles.errorMessage} id="assignment-error"></div>

      <div className={styles.buttonGroup}>
        <button
          type="button"
          className={styles.cancelButton}
          onClick={handleCancel}
        >
          {t("submissionModal.cancelButton")}
        </button>

        <button
          type="button"
          className={styles.saveButton}
          onClick={handleSubmit}
        >
          {t("submissionModal.submitButton")}
        </button>
      </div>
    </div>
  );
};

import React from "react";
import styles from "./ActionButtons.module.scss";
import { useTranslation } from "react-i18next";
import { useCourseWorkspaceStore } from "@/pages/CourseWorkspacePage/stores/useCourseWorkspaceStore";
import { submissionApiService } from "@/apis/services/submission-api";
import { useQueryClient } from "@tanstack/react-query";
import { useAssignmentSubmitStore } from "../../stores/useAssignmentSubmitStore";
import { SubmissionEntity } from "@/pages/DetailWorkspacePage/config";

interface ActionButtonsProps {
  submissionContent: string;
  submission: SubmissionEntity | null;
  selectedFiles: { id: string; file: File }[];
}

export const ActionButtons: React.FC<ActionButtonsProps> = ({
  submissionContent,
  submission,
  selectedFiles,
}) => {
  const { t } = useTranslation("detailWorkspace");
  const queryClient = useQueryClient();

  const { assignment } = useAssignmentSubmitStore();

  const { closeDetailWorkspace } = useCourseWorkspaceStore();

  const handleCancel = () => {
    closeDetailWorkspace();
  };

  const handleSubmit = async () => {
    const hasText = submissionContent.trim().length > 0;
    const hasFiles = selectedFiles.length > 0;

    if (!hasText && !hasFiles) {
      alert("Please add text or upload at least one file before submitting.");
      return;
    }

    const confirmed = window.confirm(
      t("submissionModal.confirmSubmit") || "Are you sure you want to submit?"
    );

    if (!confirmed) return;


    try {
      let submissionId = submission?.id;

      if (!submissionId) {
        await submissionApiService.createSubmission(
          assignment.id,
          submissionContent
        );
      
        const response = await submissionApiService.getSubmission(
          assignment.id
        );
      
        submissionId = response.data.data.id;
      } else {
        await submissionApiService.resubmit(
          assignment.id,
          submissionId,
          submissionContent
        );
      }
      
      if (hasFiles && submissionId) {
        await submissionApiService.uploadFiles(
          assignment.id,
          submissionId,
          selectedFiles.map(f => f.file)
        );
      }      

      await queryClient.invalidateQueries({
        queryKey: ["course-detail"],
      });

      closeDetailWorkspace();

    } catch (error) {
      console.error(error);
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

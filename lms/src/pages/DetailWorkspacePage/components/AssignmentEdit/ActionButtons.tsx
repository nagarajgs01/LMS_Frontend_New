import React from "react";
import styles from "./ActionButtons.module.scss";
import {useTranslation} from "react-i18next";
import { assignmentApiService } from "@/apis/services/assignment-api";
import { useAssignmentEditStore } from "../../stores/useAssignmentEditStore";
import { useCourseWorkspaceStore } from "@/pages/CourseWorkspacePage/stores/useCourseWorkspaceStore";
import { useQueryClient } from "@tanstack/react-query";


export const ActionButtons: React.FC = () => {
  const {t} = useTranslation("detailWorkspace");

  const { assignment } = useAssignmentEditStore();
  const {
    detailWorkspaceProps,
    closeDetailWorkspace,
    course,
  } = useCourseWorkspaceStore();

  const queryClient = useQueryClient();

  const isCreate =
    detailWorkspaceProps?.type === "teacher-assignment-add";

  const handleCancel = () => {
    closeDetailWorkspace();
  };

  const handleSave = async () => {
    try {
      if (isCreate) {
        const courseId = course?.id;
        const unitId = detailWorkspaceProps?.query?.unitId;

        if (!courseId || !unitId) {
          throw new Error("Missing courseId or unitId");
        }

        await assignmentApiService.createAssignment(
          courseId,
          unitId,
          {
            title: assignment.title,
            type: assignment.type,
            dueTime: assignment.dueTime,
          }
        );
      } else {
        await assignmentApiService.editAssignment(
          assignment.id,
          {
            title: assignment.title,
            description: assignment.description,
            type: assignment.type,
            dueTime: assignment.dueTime,
            settings: assignment.settings,
          }
        );
      }

      await queryClient.invalidateQueries({
        queryKey: ['course-detail'],
      });

      closeDetailWorkspace();
    } catch (err) {
      console.error(err);
      const errorEl = document.getElementById("assignment-error");
      if (errorEl) {
        errorEl.textContent = t("assignmentModal.saveError");
      }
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
          {t("assignmentModal.cancelButton")}
        </button>
        <button
          type="button"
          className={styles.saveButton}
          onClick={handleSave}
        >
          {t("assignmentModal.saveButton")}
        </button>
      </div>
    </div>
  );
};
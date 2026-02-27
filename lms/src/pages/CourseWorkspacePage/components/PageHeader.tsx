import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import styles from "./PageHeader.module.scss";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useCourseWorkspaceStore } from "../stores/useCourseWorkspaceStore";
import { courseApiService } from "@/apis/services/course-api";
import { useQueryClient } from "@tanstack/react-query";

export const PageHeader: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation("course");
  const {
    workspaceMode,
    setWorkspaceMode,
    role,
    course,
    persistWorkspaceChanges,
    clearStagedAssignmentDeletes,
    clearStagedFileDeletes,
  } = useCourseWorkspaceStore();

  const queryClient = useQueryClient();

  const renderActionButtons = useMemo(() => {
    if (workspaceMode === "view") {
      return (
        <>
          <button
            className={styles.publishButton}
            onClick={() => navigate(`/roster/${course.id}`)}
          >
            {t("detail.manageGroup")}
          </button>
    
          {role === "teacher" && (
            <button
              className={styles.publishButton}
              onClick={() => setWorkspaceMode("edit")}
            >
              {t("detail.editCourse")}
            </button>
          )}
        </>
      );
    }
    

    return (
      <React.Fragment>
        <button
          className={styles.cancelButton}
          onClick={() => {
            clearStagedAssignmentDeletes();
            clearStagedFileDeletes(); 
          
            if (workspaceMode === "edit") setWorkspaceMode("view");
            if (workspaceMode === "create") navigate("/course");
          }}
        >
          {t("addContent.cancelButton")}
        </button>
        <button
          className={styles.publishButton}
          onClick={async () => {
            try {
              if (workspaceMode === "create") {
                const res = await courseApiService.createCourse({
                  courseCode: course.courseCode,
                  name: course.name,
                  description: course.description,
                  school: course.school,
                  semester: course.semester,
                });

                await queryClient.invalidateQueries({ queryKey: ["courses-list"] });
                setWorkspaceMode("edit");
                navigate(`/course/${res.data}`);
              } else {
                await persistWorkspaceChanges(course.id);
                setWorkspaceMode("view");
              }
            } catch (err) {
              console.error("Failed to save", err);
              alert(
                "Failed to save: " +
                (err instanceof Error ? err.message : String(err))
              );
            }
          }}
        >
          {t("addContent.saveButton")}
        </button>
      </React.Fragment>
    );
  }, [
    workspaceMode,
    role,
    t,
    navigate,
    setWorkspaceMode,
    course,
    queryClient,
    clearStagedAssignmentDeletes,
    clearStagedFileDeletes,  // ← add this
    persistWorkspaceChanges
  ]);
  
  return (
    <div className={styles.workspaceHeader}>
      <button
        className={styles.backButton}
        onClick={() => navigate(-1)}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
      </button>

      <div className={styles.titleContainer}>
        <span className={`${styles.courseTitle} ${!course.name ? styles.placeholderTitle : ''}`}>
          {course.name || t('addContent.untitledCourse')}
        </span>
        <svg className={styles.titleArrow} width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke="currentColor">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </div>

      <div className={styles.headerActions}>
        <LanguageSwitcher />
        {renderActionButtons}
      </div>
    </div>
  );
};

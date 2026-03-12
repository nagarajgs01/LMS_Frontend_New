import React, { useCallback, useEffect, useMemo, useState } from "react";
import styles from "./AssignmentItem.module.scss";
import { IconButton } from "@/components/IconButton";
import { AssignmentPreview } from "../../types";
import { useTranslation } from "react-i18next";
import { useCourseWorkspaceStore } from "../../stores/useCourseWorkspaceStore";
import { assignmentApiService } from "@/apis/services/assignment-api";
import { AssignmentDetailCard } from "./AssignmentDetailCard";



interface AssignmentItemProps {
  activeUnitId: number | null;
  assignment: AssignmentPreview;
  onStageDelete: (assignmentId: number) => void;
}

export const AssignmentItem: React.FC<AssignmentItemProps> = ({
  activeUnitId,
  assignment,
  onStageDelete
}) => {
  const { t } = useTranslation("course");
  const {
    workspaceMode,
    role,
    openDetailWorkspace,
    course,
  } = useCourseWorkspaceStore();


  if (activeUnitId === null) throw new Error("Unknown unit");

  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState(assignment.title);

  useEffect(() => {
    setEditedTitle(assignment.title);
  }, [assignment.title]);

  const saveTitle = useCallback(() => {
    if (editedTitle.trim() !== assignment.title && editedTitle.trim()) {
      // setAssignmentDetail({title: editedTitle.trim()});
    }
    setIsEditingTitle(false);
  }, [editedTitle, assignment.title]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      saveTitle();
    } else if (e.key === 'Escape') {
      setEditedTitle(assignment.title);
      setIsEditingTitle(false);
    }
  };

  const handleBlur = () => {
    saveTitle();
  };

  const getBadgeColor = (type: string) => {
    const colorMap: Record<string, string> = {
      homework: styles.homeworkBadge,
      quiz: styles.quizBadge,
      project: styles.projectBadge,
      exam: styles.examBadge,
      lab: styles.labBadge
    };
    return colorMap[type.toLowerCase()] || styles.defaultBadge;
  };

  const ActionButtonsList = useMemo(() => {
    if (workspaceMode !== "view") {
      return (
        <>
          <IconButton
            type="edit"
            onClick={(e) => {
              e.stopPropagation();
              openDetailWorkspace({
                type: "teacher-assignment-review",
                query: {
                  courseId: course?.id ?? 0,
                  assignmentId: assignment.id,
                },
              });
            }}
            title={t("assignment.editDetails")}
          />
          <IconButton
            type="delete"
            onClick={(e) => {
              e.stopPropagation();
              onStageDelete(assignment.id);
            }}
            title={t("assignment.delete")}
          />
        </>
      );
    }


    const isPublished = Number((assignment as any).gradePublish) === 1;

    const submissionNumber = Number((assignment as any).submissionNumber ?? 0);
    const allowedResubmission =
      Number((assignment as any).settings?.allowedResubmissionCount ?? 0);

    const submissionRequired = assignment.submissionRequired === 1;

    const hasSubmitted = submissionNumber > 0;
    const resubmitLimitReached =
      hasSubmitted && submissionNumber >= allowedResubmission;

    const handleClick = (e: React.MouseEvent) => {
      e.stopPropagation();

      if (role === "teacher") {
        console.log("[AssignmentItem] open review", {
          courseId: course?.id,
          assignmentId: assignment.id,
          title: assignment.title,
          isGroup: (assignment as any).group,
          isGroupAlt: (assignment as any).isGroup,
        });
        openDetailWorkspace({
          type: "teacher-assignment-review",
          query: {
            courseId: course?.id ?? 0,
            assignmentId: assignment.id,
          },
        });
        return;
      }

      openDetailWorkspace({
        type: "student-assignment",
        query: { assignmentId: assignment.id },
      });
    };

    if (role === "teacher") {
      if (!submissionRequired) return null;
      return (
        <button className={styles.primaryActionButton} onClick={handleClick}>
          Grade
        </button>
      );
    }

    if (!submissionRequired) {
      return null;
    }

    let label = "Submit";

    if (isPublished) {
      label = "View Grade";
    } else if (hasSubmitted) {
      label = "Resubmit";
    }

    return (
      <button
        className={styles.primaryActionButton}
        onClick={handleClick}
        disabled={!isPublished && resubmitLimitReached}
        title={
          resubmitLimitReached
            ? "You have reached maximum submission attempts"
            : ""
        }
      >
        {label}
      </button>
    );
  }, [
    workspaceMode,
    role,
    assignment,
    openDetailWorkspace,
    onStageDelete,
    t,
  ]);

  const handleItemClick = (e: React.MouseEvent) => {
    if (workspaceMode === 'view') {
      setIsDetailOpen(true);
      return;
    }
    if (!e.defaultPrevented) {
      const target = e.target as HTMLElement;
      const isButton = target.closest(`.${styles.actionButtonsList}`) ||
        target.closest('button') ||
        target.tagName === 'BUTTON';

      if (!isButton && !isEditingTitle) {
        setIsEditingTitle(true);
        e.preventDefault();
      }
    }
  };

  return (
    <div
      key={assignment.id}
      className={`${styles.assignmentItem} ${workspaceMode === 'view' ? styles.viewMode : styles.editMode}`}
      onClick={handleItemClick}
    >
      <div className={styles.assignmentInfo}>
        <div className={styles.assignmentType}>
          <span className={`${styles.typeBadge} ${getBadgeColor(assignment.type)}`}>
            {assignment.type}
          </span>
        </div>

        <div className={styles.titleContainer}>
          {workspaceMode === 'view' ? (
            <React.Fragment>
              <span className={styles.assignmentTitle}>
                {assignment.title}
              </span>
              {assignment.dueTime && (
                <span className={styles.dueTime}>
                  {assignment.dueTime}
                </span>
              )}
            </React.Fragment>
          ) : (
            <React.Fragment>
              {isEditingTitle ? (
                <input
                  type="text"
                  className={styles.titleInput}
                  value={editedTitle}
                  onChange={(e) => setEditedTitle(e.target.value)}
                  onKeyDown={handleKeyDown}
                  onBlur={handleBlur}
                  onClick={(e) => e.stopPropagation()}
                  autoFocus
                />
              ) : (
                <span className={styles.editableTitle}>
                  {assignment.title}
                </span>
              )}
              <span className={styles.dueTime}>
                {assignment.dueTime}
              </span>
            </React.Fragment>
          )}
        </div>
      </div>

      <div className={styles.actionButtonsList}>
        {ActionButtonsList}
      </div>

      {isDetailOpen && (
        <AssignmentDetailCard
          assignmentId={assignment.id}
          onClose={() => setIsDetailOpen(false)}
        />
      )}
    </div>
  );
};
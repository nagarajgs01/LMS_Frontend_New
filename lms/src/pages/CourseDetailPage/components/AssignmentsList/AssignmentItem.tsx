import React, {useCallback, useEffect, useMemo, useState} from "react";
import styles from "./AssignmentItem.module.scss";
import {IconButton} from "@/components/IconButton";
import {Assignment} from "../../types";
import {useCoursePageMode} from "../../contexts/CoursePageModeContext";
import {useTranslation} from "react-i18next";
import {useCourseEditStore} from "../../store/useCourseEditStore";

interface AssignmentItemProps {
  assignment: Assignment;
}

export const AssignmentItem: React.FC<AssignmentItemProps> = ({assignment}) => {
  const {t} = useTranslation("course");
  const {
    activeUnitIndex,
    removeAssignment,
  } = useCourseEditStore();
  
  const {mode, setMode} = useCoursePageMode();
  
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState(assignment.title);
  
  useEffect(() => {
    setEditedTitle(assignment.title);
  }, [assignment.title]);
  
  const saveTitle = useCallback(() => {
    if (activeUnitIndex !== null && editedTitle.trim() !== assignment.title && editedTitle.trim()) {
      // updateAssignment(activeUnitIndex, assignment.id, { title: editedTitle.trim() });
    }
    setIsEditingTitle(false);
  }, [editedTitle, assignment.title, assignment.id, activeUnitIndex]);
  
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
    if (mode === "view") {
      return (
        <React.Fragment>
          <IconButton
            type={"view"}
            onClick={(e) => {
              e.stopPropagation();
              setMode("singleEdit");
            }}
            title={t('assignment.viewDetails')}
          />
        </React.Fragment>
      );
    }
    return (
      <React.Fragment>
        <IconButton
          type={"edit"}
          onClick={(e) => {
            e.stopPropagation();
            if (activeUnitIndex === null) return;
            setMode("singleEdit");
          }}
          title={t('assignment.editDetails')}
        />
        <IconButton
          type={"delete"}
          onClick={(e) => {
            e.stopPropagation();
            if (activeUnitIndex === null) return;
            removeAssignment(activeUnitIndex, assignment.id);
          }}
          title={t('assignment.delete')}
        />
      </React.Fragment>
    );
  }, [mode, setMode, activeUnitIndex, removeAssignment, assignment.id, t]);
  
  const handleItemClick = (e: React.MouseEvent) => {
    if (mode !== 'view' && !e.defaultPrevented) {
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
      className={`${styles.assignmentItem} ${mode === 'view' ? styles.viewMode : styles.editMode}`}
      onClick={handleItemClick}
    >
      <div className={styles.assignmentInfo}>
        <div className={styles.assignmentType}>
          <span className={`${styles.typeBadge} ${getBadgeColor(assignment.type)}`}>
            {assignment.type}
          </span>
        </div>
        
        <div className={styles.titleContainer}>
          {mode === 'view' ? (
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
              {assignment.dueTime && (
                <span className={styles.dueTime}>
                  {assignment.dueTime}
                </span>
              )}
            </React.Fragment>
          )}
        </div>
      </div>
      
      <div className={styles.actionButtonsList}>
        {ActionButtonsList}
      </div>
    </div>
  );
};
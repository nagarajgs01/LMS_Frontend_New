import React from 'react';
import {useTranslation} from "react-i18next";
import styles from './styles.module.scss';
import {useCourseUnitsStore} from "@/pages/CourseEditPage/store/useCourseUnitsStore";

const AssignmentsList: React.FC = () => {
  const {t} = useTranslation("course");
  
  const {
    courseUnits,
    activeUnitIndex,
    removeAssignment,
    openAssignmentEditModal
  } = useCourseUnitsStore();
  
  const currentUnit = activeUnitIndex !== null ? courseUnits[activeUnitIndex] : null;
  const assignments = currentUnit?.assignments || [];
  
  const handleDeleteAssignment = (e: React.MouseEvent, assignmentId: string) => {
    e.stopPropagation();
    if (activeUnitIndex === null) return;
    
    const assignmentIndex = assignments.findIndex(a => a.id === assignmentId);
    if (assignmentIndex !== -1) {
      removeAssignment(activeUnitIndex, assignmentIndex);
    }
  };
  
  if (activeUnitIndex === null || !currentUnit) {
    return null;
  }
  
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
  
  return (
    <div className={`${styles.card} ${assignments.length === 0 ? styles.hoverBg : ''}`}>
      <div className={styles.sectionHeaderRow}>
        <h3>
          {t("assignmentsList.weeklyAssignments")}
        </h3>
        <button
          type="button"
          className={styles.lightActionBtn}
          onClick={() => {
            openAssignmentEditModal(null)
          }}
          title={t("assignmentsList.addAssignmentTitle")}
        >
          {t("assignmentsList.addNew")}
        </button>
      </div>
      
      {assignments.length === 0 && (
        <div
          className={styles.dashedPlaceholder}
          onClick={() => {
            openAssignmentEditModal(null)
          }}
        >
          <div className={styles.placeholderInner}>
            <div className={styles.plusCircle}>+</div>
            <span>{t("assignmentsList.addingNewContent")}</span>
          </div>
        </div>
      )}
      
      {assignments.length > 0 && (
        <div className={styles.assignmentsList}>
          {assignments.map((assignment) => (
            <div
              key={assignment.id}
              className={styles.assignmentItem}
              onClick={() => {
                openAssignmentEditModal(assignment.id)
              }}
            >
              <div className={styles.assignmentInfo}>
                <div className={styles.assignmentType}>
                  <span className={`${styles.typeBadge} ${getBadgeColor(assignment.type)}`}>
                    {assignment.type}
                  </span>
                </div>
                <span className={styles.assignmentTitle}>
                  {assignment.title}
                </span>
              </div>
              
              <button
                className={styles.deleteButton}
                onClick={(e) => handleDeleteAssignment(e, assignment.id)}
                title={t("assignmentsList.deleteAssignment")}
              >
                <img src="/icons/trash.png" alt="delete-assignment"/>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AssignmentsList;
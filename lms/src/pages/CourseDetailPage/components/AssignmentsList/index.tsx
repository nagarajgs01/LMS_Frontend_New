import React from 'react';
import {useTranslation} from "react-i18next";
import styles from './index.module.scss';
import {useCourseEditStore} from "../../store/useCourseEditStore";
import {DeleteButton} from "@/components/DeleteButton";
import {useCoursePageMode} from "../../contexts/CoursePageModeContext";

const AssignmentsList: React.FC = () => {
  const {t} = useTranslation("course");
  
  const {
    courseUnits,
    activeUnitIndex,
    removeAssignment
  } = useCourseEditStore();
  const {setMode} = useCoursePageMode();
  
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
            setMode("singleEdit")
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
            setMode("singleEdit")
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
                setMode("singleEdit")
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
              
              <DeleteButton
                onClick={(e) => {
                  handleDeleteAssignment(e, assignment.id)
                }}
                title={t('card.deleteCourse')}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AssignmentsList;
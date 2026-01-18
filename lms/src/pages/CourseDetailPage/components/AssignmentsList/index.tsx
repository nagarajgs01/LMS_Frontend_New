import React from 'react';
import {useTranslation} from "react-i18next";
import styles from './index.module.scss';
import {useCourseEditStore} from "../../store/useCourseEditStore";
import {useCoursePageMode} from "../../contexts/CoursePageModeContext";
import {AssignmentItem} from "@/pages/CourseDetailPage/components/AssignmentsList/AssignmentItem";

const AssignmentsList: React.FC = () => {
  const {t} = useTranslation("course");
  
  const {
    courseUnits,
    activeUnitIndex
  } = useCourseEditStore();
  const {setMode} = useCoursePageMode();
  
  const currentUnit = activeUnitIndex !== null ? courseUnits[activeUnitIndex] : null;
  const assignments = currentUnit?.assignments || [];
  
  if (activeUnitIndex === null || !currentUnit) {
    return null;
  }
  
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
            <AssignmentItem assignment={assignment}/>
          ))}
        </div>
      )}
    </div>
  );
};

export default AssignmentsList;
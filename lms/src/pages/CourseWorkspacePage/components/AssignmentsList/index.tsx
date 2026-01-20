import React, {useMemo} from 'react';
import {useTranslation} from "react-i18next";
import styles from './index.module.scss';
import {AssignmentItem} from "../AssignmentsList/AssignmentItem";
import {useCourseWorkspace} from "../../contexts/useCourseWorkspace";
import {AssignmentPreview} from "../../types";

const AssignmentsList: React.FC = () => {
  const {t} = useTranslation("course");
  
  const {setMode, useCourseWorkspaceStore} = useCourseWorkspace();
  const {
    courseInfo,
    activeUnitIndex
  } = useCourseWorkspaceStore();
  
  const assignments: AssignmentPreview[] = useMemo(() => {
    return activeUnitIndex !== null ? courseInfo.courseUnits[activeUnitIndex].assignments : [];
  }, [courseInfo, activeUnitIndex]);
  
  if (activeUnitIndex === null) {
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
import React from 'react';
import {useTranslation} from "react-i18next";
import styles from './index.module.scss';
import {AssignmentItem} from "../AssignmentsList/AssignmentItem";
import {useCourseWorkspaceStore} from "../../stores/useCourseWorkspaceStore";
import {AssignmentEntity} from "@/pages/DetailWorkspacePage/config";

interface AssignmentsListProps {
  activeUnitId: string | null;
}

const AssignmentsList: React.FC<AssignmentsListProps> = ({
                                                           activeUnitId,
                                                         }) => {
  const {t} = useTranslation("course");
  
  const {
    course,
    getRelated,
    setWorkspaceMode
  } = useCourseWorkspaceStore();
  
  const assignments: AssignmentEntity[] = React.useMemo(() => {
    if (activeUnitId === null) return [];
    return getRelated("courseUnits", activeUnitId, "courseUnitAssignments");
  }, [course, activeUnitId, getRelated]);
  
  if (activeUnitId === null) {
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
            setWorkspaceMode("detailWorkspace")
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
            setWorkspaceMode("detailWorkspace")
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
          {assignments.map((assignment, index) => (
            <AssignmentItem assignment={{...assignment, dueTime: assignment.dueTime.toLocaleString(), index}} activeUnitId={activeUnitId}/>
          ))}
        </div>
      )}
    </div>
  );
};

export default AssignmentsList;
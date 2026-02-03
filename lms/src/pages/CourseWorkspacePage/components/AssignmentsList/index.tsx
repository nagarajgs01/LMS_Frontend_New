import React from 'react';
import {useTranslation} from "react-i18next";
import styles from './index.module.scss';
import {AssignmentItem} from "../AssignmentsList/AssignmentItem";
import {useCourseWorkspaceStore} from "../../stores/useCourseWorkspaceStore";
import {AssignmentEntity} from "@/pages/DetailWorkspacePage/config";
import { assignmentApiService } from "@/apis/services/assignment-api";

interface AssignmentsListProps {
  activeUnitId: number | null;
}

const AssignmentsList: React.FC<AssignmentsListProps> = ({
                                                           activeUnitId,
                                                         }) => {
  const {t} = useTranslation("course");
  
  const {
    course,
    getRelated,
    workspaceMode,
    openDetailWorkspace,
    delete: deleteEntity,
    removeRelations
  } = useCourseWorkspaceStore();
  

  const [pendingDeletes, setPendingDeletes] = React.useState<Set<number>>(new Set());
  
  const assignments: AssignmentEntity[] = React.useMemo(() => {
    if (activeUnitId === null) return [];
  
    return getRelated("courseUnits", activeUnitId, "courseUnitAssignments")
      .filter(a => !pendingDeletes.has(a.id));
  }, [course, activeUnitId, getRelated, pendingDeletes]);
  
  
  if (activeUnitId === null) {
    return null;
  }

  const stageDeleteAssignment = (assignmentId: number) => {
    const confirmed = window.confirm(
      t("assignment.confirmDelete") || "Delete this assignment?"
    );
  
    if (!confirmed) return;
  
    setPendingDeletes(prev => new Set(prev).add(assignmentId));
  };  
  
  const cancelEdits = () => {
    setPendingDeletes(new Set());
  };
  
  const saveEdits = async () => {
    if (!course || activeUnitId === null) return;
  
    for (const assignmentId of pendingDeletes) {
      await assignmentApiService.deleteAssignment(
        course.id,
        activeUnitId,
        assignmentId
      );
  
      removeRelations("courseUnitAssignments", activeUnitId, [assignmentId]);
      deleteEntity("assignments", assignmentId);
    }
  
    setPendingDeletes(new Set());
  };
  
  
  return (
    <div className={`${styles.card} ${assignments.length === 0 ? styles.hoverBg : ''}`}>
      <div className={styles.sectionHeaderRow}>
        <h3>
          {t("assignmentsList.weeklyAssignments")}
        </h3>
        {workspaceMode === "edit" && (
          <button
            type="button"
            className={styles.lightActionBtn}
            onClick={() => {
              openDetailWorkspace({
                type: "teacher-assignment-add",
                query: {
                  unitId: activeUnitId,
                },
              });              
            }}
            title={t("assignmentsList.addAssignmentTitle")}
          >
            {t("assignmentsList.addNew")}
          </button>
        )}
      </div>
      
      {assignments.length === 0 && (
        <>
          {workspaceMode === "view" && (
            <div className={styles.emptyAssignments}>
              <span className={styles.emptyAssignmentsText}>
                {t("assignmentsList.noAssignments")}
              </span>
            </div>
          )}
          {workspaceMode === "edit" && (
            <div
              className={styles.dashedPlaceholder}
              onClick={() => {
                openDetailWorkspace({
                  type: "teacher-assignment-add",
                  query: {
                    unitId: activeUnitId,
                  },
                });                
              }}
            >
              
              <div className={styles.placeholderInner}>
                <div className={styles.plusCircle}>+</div>
                <span>{t("assignmentsList.addingNewContent")}</span>
              </div>
            </div>
          )}
        </>
      )}
      
      {assignments.length > 0 && (
        <div className={styles.assignmentsList}>
          {assignments.map((assignment, index) => (
            <AssignmentItem
            key={assignment.id}
            assignment={{ ...assignment, dueTime: assignment.dueTime.toLocaleString(), index }}
            activeUnitId={activeUnitId}
            onStageDelete={stageDeleteAssignment}
          />          
          ))}
        </div>
      )}
    </div>
  );
};

export default AssignmentsList;